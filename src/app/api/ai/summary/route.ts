import { NextResponse } from "next/server";
import { getGeminiClient, GEMINI_MODEL, isGeminiConfigured, parseJsonOutput } from "@/lib/gemini";
import { Checkin, Employee, PerformanceSummaryResult } from "@/types";

interface SummaryRequestBody {
  employee?: Employee;
  checkins?: Checkin[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SummaryRequestBody;
    const employee = body.employee;
    const checkins = body.checkins ?? [];

    if (!employee) {
      return NextResponse.json(
        { error: "Employee details are required." },
        { status: 400 }
      );
    }

    if (checkins.length === 0) {
      return NextResponse.json(
        { error: "No check-ins found yet for this employee to analyze." },
        { status: 400 }
      );
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured. Set GEMINI_API_KEY in .env.local to enable AI Growth Insights.",
        },
        { status: 503 }
      );
    }

    const sorted = [...checkins].sort((a, b) => a.month.localeCompare(b.month));
    const historyLines = sorted
      .map(
        (c) =>
          `- ${c.month}: Overall ${c.score}/5 (Output Quality: ${c.output_quality}/5, Attendance: ${c.attendance}/5, Teamwork: ${c.teamwork}/5) — "${c.feedback}"`
      )
      .join("\n");

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: [
        "You are a thoughtful career growth advisor summarizing an employee's monthly check-in history in plain English.",
        "Return strictly grounded insights based only on the provided scores and manager comments:",
        "(a) performance_trend: Exactly 2 concise sentences summarizing their multi-month trajectory across Output Quality, Attendance, and Teamwork.",
        "(b) top_strength: One specific, encouraging sentence identifying their strongest consistent capability.",
        "(c) focus_areas: Exactly 2 concrete, actionable focus areas for next month.",
      ].join(" "),
      input: `Employee: ${employee.name} — ${employee.role} (${employee.department})\n\nCheck-in History:\n${historyLines}`,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            performance_trend: {
              type: "string",
              description: "Exactly 2 sentences summarizing performance trend.",
            },
            top_strength: {
              type: "string",
              description: "Top standout strength grounded in check-ins.",
            },
            focus_areas: {
              type: "array",
              items: { type: "string" },
              minItems: 2,
              maxItems: 2,
              description: "Two actionable focus areas for next month.",
            },
          },
          required: ["performance_trend", "top_strength", "focus_areas"],
        },
      },
    });

    const parsed = parseJsonOutput<PerformanceSummaryResult>(interaction.output_text);
    return NextResponse.json(parsed);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate performance insights.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
