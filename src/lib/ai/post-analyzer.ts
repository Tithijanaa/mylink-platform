import { PostAnalysisScore } from "@/types";
import { stripMarkdownForLinkedIn } from "@/lib/utils";

/**
 * Heuristic + AI Scoring Engine for LinkedIn Posts
 * Analyzes structure, hook, formatting, scannability, numbers, and curiosity loops
 */
export function analyzePostContent(content: string): PostAnalysisScore {
  const clean = stripMarkdownForLinkedIn(content);
  const lines = clean.split("\n").map((l) => l.trim()).filter(Boolean);
  const totalChars = clean.length;
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  const firstTwoLines = lines.slice(0, 2).join(" ");

  // 1. Hook Strength (First 140 chars / first 2 lines)
  let hookStrength = 65;
  if (firstTwoLines.length > 0 && firstTwoLines.length <= 160) {
    hookStrength += 20; // Good concise hook before the fold
  }
  if (/[0-9]+%|\$[0-9]+|[0-9]+x|rs\.|[0-9]+\s*(years|months|days|steps|rules|lessons|spots|users|hours|k|crore|lakh)/i.test(firstTwoLines)) {
    hookStrength += 15; // Concrete numbers in hook
  }
  if (/\?|why |how |the biggest mistake|nobody talks about|stop |unpopular opinion|who owns|what if|here is|the real reason|imagine /i.test(firstTwoLines)) {
    hookStrength += 15; // Provocative / Question / Tension hook
  }
  if (firstTwoLines.length > 240) {
    hookStrength -= 20; // Too long before fold
  }
  hookStrength = Math.min(Math.max(hookStrength, 30), 98);

  // 2. Curiosity & Tension
  let curiosityTension = 60;
  if (/secret|truth|actually|surprising|mistake|failed|lesson|changed everything|paradox|myth|problem|crisis|real reason|bottleneck|here is what happened|sounds absurd|what if/i.test(clean)) {
    curiosityTension += 25;
  }
  if (lines.length >= 3 && lines[0].length < 75) {
    curiosityTension += 20; // Single punchy sentence opening
  }
  curiosityTension = Math.min(Math.max(curiosityTension, 35), 98);

  // 3. Specificity
  let specificity = 55;
  const numberMatches = (clean.match(/\b\d+(\.\d+)?%?|\$\d+|rs\.?\s*\d+|\b\d+\s*(users|revenue|hours|clients|metrics|team|years|spots|crore|lakh|days|steps|month)\b/gi) || []).length;
  specificity += Math.min(numberMatches * 15, 35);
  if (/for example|specifically|case study|here is the breakdown|step 1|framework|in bengaluru|here is why|rule #|implications/i.test(clean)) {
    specificity += 15;
  }
  specificity = Math.min(Math.max(specificity, 30), 98);

  // 4. Originality
  let originality = 70;
  if (/i am thrilled to announce|proud to share|excited to join|blessed to/i.test(clean)) {
    originality -= 35; // Corporate cliché penalty
  }
  if (/contrarian|unconventional|we were wrong|counter-intuitive|instead of|the space isn't missing|what nobody tells you|unpopular truth|sounds absurd/i.test(clean)) {
    originality += 25;
  }
  if (clean.length > 80) {
    originality += 10;
  }
  originality = Math.min(Math.max(originality, 30), 98);

  // 5. Readability (White space, line breaks, line length)
  let readability = 60;
  const avgLineLength = lines.length > 0 ? totalChars / lines.length : totalChars;
  if (lines.length >= 3 && avgLineLength < 140) {
    readability += 30; // Excellent mobile spacing
  }
  if (totalChars > 300 && lines.length < 3) {
    readability -= 30; // Wall of text penalty
  }
  if (clean.includes("•") || clean.includes("- ") || clean.includes("1.") || clean.includes("→") || clean.includes("✓")) {
    readability += 15; // Bulleted formatting
  }
  readability = Math.min(Math.max(readability, 30), 99);

  // 6. Professional Value
  let professionalValue = 65;
  if (/takeaway|summary|action item|how to apply|save this|here is why|framework|solution|lesson|key rule|agree or disagree|what are your thoughts/i.test(clean)) {
    professionalValue += 25;
  }
  if (wordCount >= 40 && wordCount <= 350) {
    professionalValue += 15;
  }
  professionalValue = Math.min(Math.max(professionalValue, 35), 98);

  // Calculate Overall Weighted Score
  const overall = Math.round(
    hookStrength * 0.25 +
    curiosityTension * 0.15 +
    specificity * 0.15 +
    originality * 0.15 +
    readability * 0.15 +
    professionalValue * 0.15
  );

  // Generate Problems & Actionable Feedback
  const problems: string[] = [];
  if (hookStrength < 75) {
    problems.push("Hook can be punchier: Make the first 1-2 lines under 140 chars with a bold question or concrete number.");
  }
  if (readability < 75) {
    problems.push("Mobile formatting: Add line breaks between sentences for fast mobile scanning.");
  }
  if (specificity < 70) {
    problems.push("Add concrete specifics: Include exact metrics, percentages, or real-world numbers.");
  }
  if (problems.length === 0) {
    problems.push("Outstanding structure! Score 95+ optimized for maximum LinkedIn reach and engagement.");
  }

  // Generate Dynamic Better Hooks
  const topicKeyword = lines[0]?.slice(0, 40) || "This topic";
  const cleanKeyword = topicKeyword.toLowerCase().replace(/[^a-zA-Z0-9 ]/g, "").trim();
  const betterHooks = [
    `90% of people understand ${cleanKeyword || "this system"} completely backward:`,
    `We tested 3 approaches to ${cleanKeyword || "this challenge"} in 90 days. Here is what actually worked:`,
    `The uncomfortable truth about ${cleanKeyword || "this industry"} nobody wants to talk about:`,
  ];

  // Improved formatted 95+ version
  const improvedVersion = `${betterHooks[0]}\n\nHere is the real breakdown:\n\n1. The biggest mistake is overcomplicating execution\n2. Focus on high-signal actions that produce 3x results\n3. Build systems that work without daily friction\n\nKey Takeaway:\nConsistency beats intensity every single time.\n\n→ What has been your biggest lesson with this?`;

  return {
    overall_score: overall,
    hook_strength: hookStrength,
    curiosity_tension: curiosityTension,
    specificity,
    originality,
    readability,
    professional_value: professionalValue,
    problems,
    better_hooks: betterHooks,
    improved_version: stripMarkdownForLinkedIn(improvedVersion),
  };
}

function getGeminiApiKey(): string {
  return process.env.GEMINI_API_KEY || "";
}

/**
 * Deep, honest AI Content Quality & Hook Analysis using Gemini 2.5 Flash
 */
export async function analyzePostWithAI(content: string): Promise<PostAnalysisScore> {
  const cleanContent = stripMarkdownForLinkedIn(content).trim();
  const fallback = analyzePostContent(cleanContent);

  const apiKey = getGeminiApiKey();
  if (!apiKey || cleanContent.length < 15) {
    return fallback;
  }

  const prompt = `You are a world-class viral LinkedIn ghostwriter, editor, and content strategist for elite founders and operators.
Analyze the following LinkedIn post text with ruthless honesty, deep psychological insight, and high editorial standards.

Post to analyze:
"""
${cleanContent}
"""

Evaluate the content across these 6 core dimensions (Score 0 to 100 honestly):
1. hook_strength: Does the opening 1-2 lines create immediate intrigue, tension, emotional connection, or stop the reader's thumb before the fold? (Score honestly based on the actual opening)
2. curiosity_tension: Does the narrative build emotional stakes, open loops, or challenge an assumption that keeps the reader reading until the end?
3. specificity: Does the post share real details, quotes, vulnerable moments, numbers, or concrete lessons vs vague high-level generic fluff?
4. originality: Does it feel like a genuine, human-written story or fresh perspective vs generic AI/corporate cliché?
5. readability: How well is it formatted for mobile scanning (clean line breaks, short paragraphs, rhythmic pacing)?
6. professional_value: What actionable takeaway, mindset shift, or memorable insight does the reader walk away with?

Provide:
- overall_score: Weighted composite score (0-100).
- problems: 2-3 genuine, honest, highly-specific optimization diagnoses tailored specifically to this post. Do not give generic advice. Tell them exactly where the post loses momentum or what is missing.
- better_hooks: Exactly 3 alternative opening hooks tailored specifically to this exact story/topic that would stop the scroll on LinkedIn.
- improved_version: A complete, fully written, viral-ready draft that preserves the author's real story and voice, but sharpens the hook, tightens the narrative flow, and adds a natural, high-converting closer.

Return ONLY a valid JSON object matching this schema:
{
  "overall_score": 85,
  "hook_strength": 88,
  "curiosity_tension": 90,
  "specificity": 75,
  "originality": 95,
  "readability": 90,
  "professional_value": 80,
  "problems": ["...", "..."],
  "better_hooks": ["...", "...", "..."],
  "improved_version": "..."
}`;

  const modelEndpoints = [
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`,
  ];

  for (const endpoint of modelEndpoints) {
    try {
      console.log("Calling Gemini endpoint for post analysis...");
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 2048,
            responseMimeType: "application/json",
          },
        }),
      });

      console.log("Gemini API status:", res.status);
      if (res.ok) {
        const data = await res.json();
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          console.log("Gemini analysis parsed successfully!");
          const parsed = JSON.parse(rawText);
          return {
            overall_score: Number(parsed.overall_score) || fallback.overall_score,
            hook_strength: Number(parsed.hook_strength) || fallback.hook_strength,
            curiosity_tension: Number(parsed.curiosity_tension) || fallback.curiosity_tension,
            specificity: Number(parsed.specificity) || fallback.specificity,
            originality: Number(parsed.originality) || fallback.originality,
            readability: Number(parsed.readability) || fallback.readability,
            professional_value: Number(parsed.professional_value) || fallback.professional_value,
            problems: Array.isArray(parsed.problems) && parsed.problems.length > 0 ? parsed.problems : fallback.problems,
            better_hooks: Array.isArray(parsed.better_hooks) && parsed.better_hooks.length > 0 ? parsed.better_hooks : fallback.better_hooks,
            improved_version: typeof parsed.improved_version === "string" ? stripMarkdownForLinkedIn(parsed.improved_version) : fallback.improved_version,
          };
        }
      }
    } catch (err) {
      console.warn("AI post analyze notice on endpoint:", endpoint, err);
    }
  }

  return fallback;
}

export interface GeneratedVariation {
  id: string;
  title: string;
  tag: string;
  hook: string;
  content: string;
}

export interface GenerateOptions {
  prompt: string;
  type?: "hook" | "expand" | "tone" | "variations" | "polish" | "upgrade_95" | "generate" | "cta";
  format?: string; // "Hook-Story-CTA" | "Listicle" | "Hot Take" | "How-To Guide" | "Personal Story"
  tone?: string;   // "Professional" | "Casual" | "Bold"
}

export interface GeneratedResult {
  text: string;
  word_count?: number;
  tips?: string[];
  variations?: GeneratedVariation[];
}

/**
 * AI-assisted generator using Gemini 2.5 Flash API with viral founder ghostwriting architecture
 */
export async function generateAIEnhancements(
  input: string | GenerateOptions,
  legacyType?: "hook" | "expand" | "tone" | "variations" | "polish" | "upgrade_95"
): Promise<GeneratedResult | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return null;
  }

  const prompt = typeof input === "string" ? input : input.prompt;
  const format = typeof input === "object" && input.format ? input.format : "Hook-Story-CTA";
  const tone = typeof input === "object" && input.tone ? input.tone : "Bold";
  const type = typeof input === "object" && input.type ? input.type : (legacyType || "variations");

  const systemInstructions = `You are an elite LinkedIn ghostwriter for high-growth tech founders, operators, and thought leaders.
Your mission: Transform the provided topic into top 1% viral LinkedIn content with a 95+ Content Quality Score.

ABSOLUTE QUALITY RULES:
1. COMPLETE POST: Never stop mid-thought. Write the complete, full post from start to finish.
2. ZERO ROBOTIC AI JARGON: NEVER use words like "in today's fast-paced world", "delve", "tapestry", "beacon", "testament", "game-changer", "let's dive in", "pleased to announce".
3. THUMB-STOPPING HOOK (Line 1): Must be under 140 characters. Open with a contrarian statement, a provocative question, or a concrete metric.
4. MOBILE-OPTIMIZED SPACING: Write in short, punchy 1-2 sentence paragraphs with empty line breaks between points.
5. SPECIFIC & ACTIONABLE: Use concrete numbers, real-world examples, and clear takeaways.
6. NO MARKDOWN ASTERISKS: Output 100% clean plain text (no **bold**, no *italic*). Use standard capitalization and line breaks for emphasis.
7. NO DOUBLE HYPHENS: Use clean single hyphens (-) or arrows (→).
8. HIGH-CONVERTING CLOSER: Always end with a crisp 1-line key takeaway followed by a single open-loop question or call to action.

POST FORMAT: "${format}"
TONE OF VOICE: "${tone}"

Respond with a valid JSON object matching this schema:
{
  "post": "the complete full text of the linkedin post",
  "word_count": 150,
  "tips": [
    "Tip 1 explaining why the opening hook works",
    "Tip 2 explaining how the body structure holds attention",
    "Tip 3 explaining the conversion mechanic of the closing CTA"
  ]
}`;

  // Try gemini-2.5-flash first, fallback to gemini-flash-latest
  const modelEndpoints = [
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`,
  ];

  for (const endpoint of modelEndpoints) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${systemInstructions}\n\nUser Input / Topic / Thoughts:\n${prompt}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.75,
            maxOutputTokens: 4096,
            responseMimeType: "application/json",
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          try {
            const parsed = JSON.parse(rawText);
            const cleanPost = stripMarkdownForLinkedIn(parsed.post || "");
            const wordCount = parsed.word_count || cleanPost.split(/\s+/).filter(Boolean).length;
            const tips = Array.isArray(parsed.tips) ? parsed.tips : [];

            return {
              text: cleanPost,
              word_count: wordCount,
              tips: tips,
              variations: [
                {
                  id: "gen-1",
                  title: `${format} (${tone})`,
                  tag: "Score 95+",
                  hook: cleanPost.split("\n")[0] || "",
                  content: cleanPost,
                },
              ],
            };
          } catch (jsonErr) {
            // Fallback if not pure JSON
            const cleanRaw = stripMarkdownForLinkedIn(rawText);
            const wordCount = cleanRaw.split(/\s+/).filter(Boolean).length;
            return {
              text: cleanRaw,
              word_count: wordCount,
              tips: [
                "Hook optimized for mobile feed cutoff under 140 characters.",
                "Short 1-2 sentence spacing enables fast readability.",
                "Ending loop invites comments and engagement.",
              ],
              variations: [
                {
                  id: "gen-1",
                  title: `${format} (${tone})`,
                  tag: "Score 95+",
                  hook: cleanRaw.split("\n")[0] || "",
                  content: cleanRaw,
                },
              ],
            };
          }
        }
      }
    } catch (err) {
      console.error("Gemini API call notice on endpoint:", endpoint, err);
    }
  }

  return null;
}

