import { NextResponse } from "next/server";
import { getGeminiClient, GEMINI_MODEL, isGeminiConfigured, parseJsonOutput } from "@/lib/gemini";
import { Checkin, Employee, HrAskResult } from "@/types";

interface AskRequestBody {
  question?: string;
  currentMonth?: string;
  employees?: Employee[];
  checkins?: Checkin[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AskRequestBody;
    const question = (body.question ?? "").trim();
    const currentMonth = body.currentMonth ?? "2026-12";
    const employees = body.employees ?? [];
    const checkins = body.checkins ?? [];

    if (!question) {
      return NextResponse.json(
        { error: "Please enter an HR question." },
        { status: 400 }
      );
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured. Set GEMINI_API_KEY in .env.local to ask Crystal AI.",
        },
        { status: 503 }
      );
    }

    const rosterSummary = employees.map((emp) => {
      const empCheckins = checkins
        .filter((c) => c.employee_id === emp.id)
        .sort((a, b) => b.month.localeCompare(a.month));
      const hasCurrentMonth = empCheckins.some((c) => c.month === currentMonth);
      const latest = empCheckins[0];

      return {
        name: emp.name,
        role: emp.role,
        department: emp.department,
        status_for_selected_month: hasCurrentMonth ? "Completed" : "Pending",
        latest_month: latest?.month ?? null,
        latest_overall_score: latest?.score ?? null,
        latest_dimensions: latest
          ? {
              output_quality: latest.output_quality,
              attendance: latest.attendance,
              teamwork: latest.teamwork,
            }
          : null,
        recent_checkins: empCheckins.slice(0, 4).map((c) => ({
          month: c.month,
          score: c.score,
          output_quality: c.output_quality,
          attendance: c.attendance,
          teamwork: c.teamwork,
          feedback: c.feedback,
        })),
      };
    });

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        "You are Crystal AI, an HR & People Operations assistant. Answer the manager's question accurately and concisely using ONLY the provided employee and check-in JSON data for the selected month. Do not invent names or scores. Also list any relevant employee names in matched_employees.",
      input: `Selected Month: ${currentMonth}\nQuestion: ${question}\n\nTeam Data:\n${JSON.stringify(rosterSummary)}`,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            answer: {
              type: "string",
              description: "Concise, accurate answer in plain English.",
            },
            matched_employees: {
              type: "array",
              items: { type: "string" },
              description: "List of employee names referenced in the answer.",
            },
          },
          required: ["answer", "matched_employees"],
        },
      },
    });

    const parsed = parseJsonOutput<HrAskResult>(interaction.output_text);
    return NextResponse.json(parsed);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to answer HR question.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
