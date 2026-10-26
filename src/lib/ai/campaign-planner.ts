import { scrapeWebsiteContext, ScrapedWebsiteContext } from "./website-scraper";
import { stripMarkdownForLinkedIn } from "@/lib/utils";

export {
  type PostArchetype,
  type ScheduledDay,
  type DateRangeStats,
  type CampaignPostDraft,
  type GeneratedCampaign,
  calculateDateRangeDays,
  STRATEGIC_PILLARS,
  ARCHETYPES,
} from "@/lib/campaigns/date-math";

import {
  type PostArchetype,
  type ScheduledDay,
  type DateRangeStats,
  type CampaignPostDraft,
  type GeneratedCampaign,
  calculateDateRangeDays,
  STRATEGIC_PILLARS,
  ARCHETYPES,
} from "@/lib/campaigns/date-math";

export interface CampaignGenerationParams {
  brief: string;
  website_url?: string;
  target_audience?: string;
  start_date?: string; // "YYYY-MM-DD"
  end_date?: string;   // "YYYY-MM-DD"
  posting_mode?: "weekdays" | "everyday" | "custom";
  custom_days?: number[]; // [1, 2, 3, 4, 5]
  month?: number;
  year?: number;
  posting_time?: string; // "09:00"
  tone?: string;
}



const ARCHETYPE_DIRECTIVES: Record<PostArchetype, string> = {
  "Mistake Teardown":
    "Focus: Dissect a costly, counter-intuitive mistake made by decision makers. Hook: Pattern interruption exposing the financial/operational cost ('Most teams lose $30k-$50k before discovering this flaw'). Body: 3 clear symptoms + root cause analysis + a 3-step practical fix with concrete tools or workflow. Lead Strategy: Ask an open scenario question ('Has your team hit this blocker? How did you navigate it?') to draw senior decision makers into the comments.",
  "Actionable Playbook":
    "Focus: A high-density tactical teardown or implementation roadmap. Hook: Bold promise of an unfair advantage without standard friction. Body: A 4-step framework packed with real metrics, tools, and execution steps using bullet points. Lead Strategy: Saveable asset trigger. Closes with: 'Save this post for your next planning sprint. If you want the complete checklist with templates, comment [PLAYBOOK] below and I will send it directly to your DMs.'",
  "Case Study & Results":
    "Focus: Concrete proof of competence and client transformation. Hook: Specific before-and-after outcome ('How we rescued a stalled 6-month build and launched to 10k users in 21 days'). Body: 1. The messy starting situation and constraints. 2. The pivotal technical/strategic decision. 3. Three measurable business impacts. Lead Strategy: 'Facing a similar bottleneck in your product or architecture? Drop me a DM with [AUDIT] and let us review your setup.'",
  "Contrarian Debate":
    "Focus: Unpopular industry opinion backed by cold hard logic. Hook: A sharp, contrarian stance challenging an overhyped consensus ('Stop doing X in 2026. It is burning your runway. Here is what works now'). Body: Why common advice fails with 3 indisputable points and the superior alternative. Lead Strategy: 'Agree or disagree? Share your perspective in the comments below—I reply to every thought.' (Ignites the LinkedIn algorithm debate loop).",
  "Lead Magnet & Offer":
    "Focus: Direct high-intent inbound lead generation. Hook: Announce an exclusive, high-value asset or diagnostic tool (e.g. Free Tech Stack Audit, Growth Roadmap, Architecture Checklist). Body: 3 core frameworks/insights revealed inside and why founders keep requesting it. Lead Strategy: 'Drop a comment with [RESOURCE_KEYWORD] below and connect with me—I will message the complete guide directly to your inbox within an hour.' (Direct pipeline of warm client leads).",
};

function getGeminiApiKey(): string {
  return process.env.GEMINI_API_KEY || "";
}

function cleanAndParseJSON(rawText: string): any {
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/i, "").replace(/```\s*$/i, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/i, "").replace(/```\s*$/i, "");
  }
  cleaned = cleaned.trim();

  try {
    return JSON.parse(cleaned);
  } catch (initialErr) {
    const lastOpenBrace = cleaned.lastIndexOf("{");
    const lastCloseBrace = cleaned.lastIndexOf("}");
    if (lastCloseBrace > lastOpenBrace) {
      const candidate = cleaned.slice(0, lastCloseBrace + 1);
      try {
        return JSON.parse(candidate);
      } catch {}
    }

    const firstBrace = cleaned.indexOf("{");
    if (firstBrace !== -1) {
      for (let i = cleaned.length - 1; i > firstBrace; i--) {
        if (cleaned[i] === "}") {
          try {
            return JSON.parse(cleaned.slice(firstBrace, i + 1));
          } catch {}
        }
      }
    }

    throw initialErr;
  }
}

/**
 * Calls Gemini for a focused batch of 4 to 6 posts
 * Crafts deep, non-generic, high-converting posts with dynamic archetypes and lead generation loops.
 */
async function generatePostBatch(
  apiKey: string,
  batchDays: ScheduledDay[],
  context: {
    brief: string;
    target_audience: string;
    tone: string;
    siteContextSnippet: string;
    posting_time: string;
    batchIndex: number;
    totalBatches: number;
    campaignName?: string;
  }
): Promise<{ campaignName?: string; strategySummary?: string; posts: CampaignPostDraft[] }> {
  const currentPillar = batchDays[0]?.pillar || "Authority";

  const scheduleListStr = batchDays
    .map(
      (d, i) =>
        `Post #${i + 1}:
- Date: ${d.dateStr} (${d.dayName})
- Strategic Pillar: ${d.pillar}
- Post Archetype: ${d.archetype}
- Archetype Directive: ${ARCHETYPE_DIRECTIVES[d.archetype]}`
    )
    .join("\n\n");

  const prompt = `You are a world-class LinkedIn ghostwriter, B2B growth strategist, and lead generation architect.
Your mission is to write high-performing, deeply substantive LinkedIn posts for Phase ${context.batchIndex + 1} of ${context.totalBatches} (${currentPillar} Focus).

CAMPAIGN BRIEF & BUSINESS CONTEXT:
"${context.brief}"

TARGET AUDIENCE:
"${context.target_audience}"

TONE & PERSONALITY:
"${context.tone}"
${context.siteContextSnippet}

CRITICAL QUALITY, ENGAGEMENT & LEAD GENERATION DIRECTIVES:
1. DEPTH, SUBSTANCE & DWELL TIME (STRICTLY 200 TO 300 WORDS PER POST):
   - Do NOT write short, generic, surface-level snippets. The user specifically requires in-depth, valuable posts.
   - Every post must feel meaty, authoritative, and packed with concrete insights, real numbers (e.g. "42%", "3 weeks", "$60k savings", "10k users"), or actionable implementation steps.
   - Long dwell time on LinkedIn signals the algorithm to distribute the post to 2nd and 3rd degree connections.

2. TOTAL ANTI-PATTERN DIVERSITY (NO TWO POSTS MAY FEEL SIMILAR):
   - Strictly vary your writing syntax, rhythm, and structure across every single post.
   - Rotate opening hook styles:
     * Post A: Shocking data or pattern interrupt question.
     * Post B: A blunt contrarian declaration that challenges industry consensus.
     * Post C: A gritty founder narrative / milestone story.
     * Post D: A numbered 4-step execution teardown.
     * Post E: An exclusive high-value lead magnet giveaway.
   - NEVER start two posts with the same phrase (e.g. forbid starting with "Most founders...", "Here is the truth...", "I learned that...").

3. DAY-ONE LEAD GENERATION & ENGAGEMENT HOOKS:
   - The primary motive of every post is to ENGAGE readers and ACQUIRE LEADS.
   - Posts must end with an explicit, high-converting call to action:
     * Lead Magnet Archetype: "Drop a comment with '[KEYWORD]' below and connect with me—I will message you the complete breakdown directly to your DMs within an hour."
     * Actionable Playbook Archetype: "Save this post for your next architecture/sprint review. If you want the full template, comment '[PLAYBOOK]' below."
     * Contrarian Archetype: "Agree or disagree? Share your perspective in the comments below—I reply to every comment."
     * Case Study Archetype: "Facing a similar bottleneck? Send me a DM with '[AUDIT]' and let us examine your current setup."

4. THUMB-STOPPING HOOK (FIRST 140 CHARACTERS):
   - The opening 1-2 lines must create an irresistible curiosity gap before the desktop/mobile "...see more" fold.

5. STRICTLY BAN ALL AI CLICHÉS:
   - NEVER use: "in today's fast-paced world", "delve", "tapestry", "game-changer", "let's dive in", "beacon", "testament", "supercharge", "thrilled to announce", "pivotal", "pleased to share", "unlock the power".
   - Write like an experienced, battle-tested founder speaking directly to another executive over coffee.

6. CLEAN MOBILE-FIRST FORMATTING:
   - 1 to 2 sentences per line maximum.
   - Generous whitespace and blank lines between every paragraph.
   - Use clean bullets (• or → or 1., 2., 3.).
   - NEVER use markdown asterisks (**bold** or *italic*) — write clean plain text.

7. STRICTLY ZERO EMOJIS:
   - Do NOT use emojis anywhere in the post content or hashtags. Rely entirely on punchy prose, line breaks, and clean bullet symbols.

GENERATE EXACTLY ${batchDays.length} POSTS MATCHING THIS SPECIFICATION:
${scheduleListStr}

OUTPUT FORMAT:
Return ONLY a valid JSON object matching this exact schema:
{
  "campaign_name": "${context.campaignName || "Growth Campaign"}",
  "strategy_summary": "1-2 sentences on this phase's strategic objective and lead generation focus",
  "posts": [
    {
      "date": "YYYY-MM-DD",
      "time": "${context.posting_time}",
      "day_of_week": "Monday",
      "pillar": "${currentPillar}",
      "archetype": "Mistake Teardown",
      "lead_strategy": "Direct Comment-for-DM Lead Magnet or Inbound Debate Catalyst",
      "lead_magnet_keyword": "KEYWORD or null",
      "angle_title": "Concise compelling angle title",
      "hook": "The exact opening hook lines (first 1-2 lines before '...see more')",
      "content": "The complete full body text (200-300 words) formatted for LinkedIn with generous whitespace and zero emojis",
      "hashtags": ["#Tag1", "#Tag2", "#Tag3"],
      "suggested_image_url": "URL from pool or null"
    }
  ]
}`;

  const modelEndpoints = [
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`,
  ];

  let rawJson = "";

  for (const endpoint of modelEndpoints) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.75,
            maxOutputTokens: 8192,
            responseMimeType: "application/json",
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (rawJson) break;
      } else {
        const err = await res.text();
        console.warn(`Gemini batch ${context.batchIndex + 1} call error (${res.status}):`, err);
      }
    } catch (e: any) {
      console.warn("Gemini batch fetch error:", e.message);
    }
  }

  if (!rawJson) {
    throw new Error(`Failed to generate posts for batch ${context.batchIndex + 1}.`);
  }

  const parsed = cleanAndParseJSON(rawJson);
  const posts: CampaignPostDraft[] = (parsed.posts || []).map((p: any, idx: number) => {
    const matchingDay = batchDays[idx] || batchDays[batchDays.length - 1];
    const cleanContent = stripMarkdownForLinkedIn(p.content || "");
    const cleanHook = p.hook || cleanContent.split("\n")[0] || "";

    return {
      id: `camp-${Date.now()}-${context.batchIndex}-${idx + 1}`,
      date: p.date || matchingDay.dateStr,
      time: p.time || context.posting_time,
      day_of_week: p.day_of_week || matchingDay.dayName,
      week_number: matchingDay.weekNum,
      pillar: p.pillar || matchingDay.pillar,
      archetype: p.archetype || matchingDay.archetype,
      lead_strategy: p.lead_strategy || (matchingDay.archetype === "Lead Magnet & Offer" ? "Inbound Comment-to-DM Lead Magnet" : "High Dwell-Time Authority Builder"),
      lead_magnet_keyword: p.lead_magnet_keyword || null,
      angle_title: p.angle_title || `Strategic Post ${idx + 1}`,
      hook: cleanHook,
      content: cleanContent,
      hashtags: Array.isArray(p.hashtags) ? p.hashtags : [],
      suggested_image_url: p.suggested_image_url || null,
    };
  });

  return {
    campaignName: parsed.campaign_name,
    strategySummary: parsed.strategy_summary,
    posts,
  };
}

/**
 * Algorithmic Campaign Generator
 * Executes progressive, multi-phase batching with dynamic archetypes to ensure
 * zero repetition, maximum engagement, and active lead generation loops.
 */
export async function generateFullMonthlyCampaign(
  params: CampaignGenerationParams
): Promise<GeneratedCampaign> {
  const {
    brief,
    website_url,
    target_audience = "Industry Professionals, Decision Makers & Founders",
    start_date,
    end_date,
    posting_mode = "weekdays",
    custom_days = [1, 2, 3, 4, 5],
    month,
    year,
    posting_time = "09:00",
    tone = "Authoritative, engaging, human, and insightful",
  } = params;

  let startDate = start_date;
  let endDate = end_date;

  if (!startDate || !endDate) {
    const targetYear = year || new Date().getFullYear();
    const targetMonth = month || new Date().getMonth() + 1;
    const totalDays = new Date(targetYear, targetMonth, 0).getDate();
    const mm = String(targetMonth).padStart(2, "0");
    startDate = `${targetYear}-${mm}-01`;
    endDate = `${targetYear}-${mm}-${String(totalDays).padStart(2, "0")}`;
  }

  // 1. Calculate schedule days & duration metrics with diverse archetypes
  const { days: scheduledDays, stats } = calculateDateRangeDays(
    startDate,
    endDate,
    posting_mode,
    custom_days
  );

  if (scheduledDays.length === 0) {
    throw new Error("No scheduled dates found for the given range and posting mode.");
  }

  // 2. Scrape website if provided
  let scrapedSite: ScrapedWebsiteContext | null = null;
  if (website_url && website_url.trim().length > 3) {
    try {
      scrapedSite = await scrapeWebsiteContext(website_url.trim());
    } catch (e) {
      console.warn("Could not scrape website for campaign:", e);
    }
  }

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in .env.local");
  }

  // 3. Prepare Rich Context
  let siteContextSnippet = "";
  if (scrapedSite) {
    siteContextSnippet = `
WEBSITE SCRAPED INTELLIGENCE:
- Website URL: ${scrapedSite.url}
- Brand / Title: ${scrapedSite.title}
- Description: ${scrapedSite.description}
- Key Headings / Value Props:
${scrapedSite.headings.slice(0, 8).map((h) => `  * ${h}`).join("\n")}
- Extracted FAQs & Objections Handled:
${scrapedSite.faqs.slice(0, 5).map((f) => `  * Q: ${f.question} -> A: ${f.answer}`).join("\n")}
- Discovered Brand Images Pool:
${scrapedSite.images.slice(0, 5).map((img, i) => `  [Image ${i + 1}]: ${img}`).join("\n")}
- Additional Site Snippet: ${scrapedSite.mainTextSnippet.slice(0, 1000)}
`;
  }

  // 4. Partition scheduled days into optimal batches of 4 to 5 posts
  const BATCH_SIZE = 5;
  const batches: ScheduledDay[][] = [];
  for (let i = 0; i < scheduledDays.length; i += BATCH_SIZE) {
    batches.push(scheduledDays.slice(i, i + BATCH_SIZE));
  }

  console.log(
    `Starting high-engagement viral campaign generation across ${batches.length} sequential batches (${scheduledDays.length} total posts)...`
  );

  let campaignName = "Strategic Growth Campaign";
  let strategySummary = `A multi-archetype lead generation campaign spanning ${stats.totalDays} days (${scheduledDays.length} posts).`;
  const allPosts: CampaignPostDraft[] = [];

  for (let bIndex = 0; bIndex < batches.length; bIndex++) {
    const currentBatch = batches[bIndex];
    const batchResult = await generatePostBatch(apiKey, currentBatch, {
      brief,
      target_audience,
      tone,
      siteContextSnippet,
      posting_time,
      batchIndex: bIndex,
      totalBatches: batches.length,
      campaignName: bIndex === 0 ? undefined : campaignName,
    });

    if (bIndex === 0 && batchResult.campaignName) {
      campaignName = batchResult.campaignName;
    }
    if (bIndex === 0 && batchResult.strategySummary) {
      strategySummary = batchResult.strategySummary;
    }

    allPosts.push(...batchResult.posts);
  }

  return {
    campaign_name: campaignName,
    strategy_summary: strategySummary,
    target_audience,
    total_posts: allPosts.length,
    start_date: startDate,
    end_date: endDate,
    stats,
    scraped_site: scrapedSite,
    posts: allPosts,
  };
}
