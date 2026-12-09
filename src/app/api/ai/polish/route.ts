import { NextResponse } from "next/server";
import { getGeminiClient, GEMINI_MODEL, isGeminiConfigured, parseJsonOutput } from "@/lib/gemini";
import { PolishResult } from "@/types";

interface PolishRequestBody {
  employeeName?: string;
  employeeRole?: string;
  outputQuality?: number;
  attendance?: number;
  teamwork?: number;
  notes?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PolishRequestBody;
    const notes = (body.notes ?? "").trim();

    if (!notes) {
      return NextResponse.json(
        { error: "Please enter rough manager notes before polishing." },
        { status: 400 }
      );
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured. Set GEMINI_API_KEY in .env.local to enable AI Feedback Polisher.",
        },
        { status: 503 }
      );
    }

    const ai = getGeminiClient();
    const outputQuality = Number(body.outputQuality ?? 3);
    const attendance = Number(body.attendance ?? 3);
    const teamwork = Number(body.teamwork ?? 3);

    const prompt = [
      `Employee: ${body.employeeName ?? "Team Member"} (${body.employeeRole ?? "Staff"})`,
      `Monthly Scores (1-5 scale):`,
      `- Output Quality: ${outputQuality}/5`,
      `- Attendance: ${attendance}/5`,
      `- Teamwork: ${teamwork}/5`,
      `Manager's rough notes:`,
      `"""${notes}"""`,
    ].join("\n");

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: [
        "You are an experienced People Operations coach helping a manager write clear, constructive, specific monthly check-in feedback.",
        "1) Rewrite the manager's rough notes into 2-4 crisp, professional, actionable sentences addressed appropriately (third-person or direct constructive review style) without inventing facts not present in the notes.",
        "2) Also perform a Score-Comment Consistency Check: compare the 3 numeric scores (1-5) against the sentiment and specifics in the notes. Set consistency_flag to true ONLY if there is a clear mismatch (e.g., a low score <= 2 with purely glowing praise, or high 5/5 scores with serious unresolved criticism), and provide a brief 1-sentence consistency_note explaining the mismatch; otherwise set consistency_flag to false and consistency_note to null.",
      ].join(" "),
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            polished_feedback: {
              type: "string",
              description: "Polished, constructive, professional manager feedback.",
            },
            consistency_flag: {
              type: "boolean",
              description: "True if numeric scores noticeably contradict the written notes.",
            },
            consistency_note: {
              type: ["string", "null"],
              description: "Short explanation of the score-comment mismatch, or null.",
            },
          },
          required: ["polished_feedback", "consistency_flag", "consistency_note"],
        },
      },
    });

    const parsed = parseJsonOutput<PolishResult>(interaction.output_text);
    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to polish feedback.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
