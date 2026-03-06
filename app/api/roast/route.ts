import { NextRequest, NextResponse } from 'next/server';

interface AnalysisResult {
  score: number;
  roasts: string[];
  wins: string[];
  url: string;
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    
    if (!url || !url.startsWith('http')) {
      return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
    }

    const startTime = Date.now();
    
    // Fetch the page
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'LandingPageRoaster/1.0 (https://roast.revolutionai.io)',
      },
    });
    
    const loadTime = Date.now() - startTime;
    const html = await response.text();
    
    const roasts: string[] = [];
    const wins: string[] = [];
    let score = 100;

    // Check HTTPS
    if (!url.startsWith('https://')) {
      roasts.push("No HTTPS in 2026? That's a trust killer. Get an SSL cert, they're free.");
      score -= 15;
    } else {
      wins.push("✅ HTTPS enabled — you're not a complete amateur");
    }

    // Check load time
    if (loadTime > 3000) {
      roasts.push(`Page took ${loadTime}ms to respond. Users bounce after 3 seconds. Speed it up!`);
      score -= 15;
    } else if (loadTime < 1000) {
      wins.push(`✅ Fast response time (${loadTime}ms) — users won't bounce`);
    }

    // Extract title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch?.[1]?.trim() || '';
    
    if (!title) {
      roasts.push("Your page title is missing. That's like showing up to a job interview naked. 🔥");
      score -= 15;
    } else if (title.length < 30) {
      roasts.push("Title under 30 chars? You're wasting prime real estate. Google gives you 60 characters — use them!");
      score -= 5;
    } else if (title.length > 60) {
      roasts.push("Your title is longer than a CVS receipt. Google's gonna chop it. Keep it under 60 chars.");
      score -= 5;
    } else {
      wins.push("✅ Title length is solid (30-60 chars)");
    }

    // Check meta description
    const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
                      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
    const description = descMatch?.[1]?.trim() || '';
    
    if (!description) {
      roasts.push("No meta description? You're letting Google write your sales pitch. Bold strategy. 🎲");
      score -= 10;
    } else if (description.length < 70) {
      roasts.push("That meta description is shorter than a tweet. Give people a reason to click!");
      score -= 5;
    } else if (description.length > 160) {
      roasts.push("Meta description over 160 chars gets truncated. Tighten it up.");
      score -= 3;
    } else {
      wins.push("✅ Meta description is in the sweet spot");
    }

    // Check H1
    const h1Matches = html.match(/<h1[^>]*>/gi) || [];
    if (h1Matches.length === 0) {
      roasts.push("Can't find an H1 tag. Search engines are squinting trying to figure out what your page is about.");
      score -= 10;
    } else if (h1Matches.length > 1) {
      roasts.push(`Found ${h1Matches.length} H1 tags. Pick a lane. You're confusing both users and Google.`);
      score -= 5;
    } else {
      wins.push("✅ H1 tag present — search engines can read");
    }

    // Check OG image
    const ogImageMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
    if (!ogImageMatch) {
      roasts.push("No Open Graph image. Your social shares look like plain toast. 🍞");
      score -= 10;
    } else {
      wins.push("✅ OG image set — your social shares won't look tragic");
    }

    // Check for obvious CTA buttons
    const ctaPatterns = /(sign up|get started|try free|buy now|subscribe|join|start|download|contact)/i;
    const hasVisibleCTA = ctaPatterns.test(html);
    if (!hasVisibleCTA) {
      roasts.push("Where's your call-to-action? What do you want visitors to DO?");
      score -= 10;
    }

    // Check viewport meta for mobile
    const hasViewport = html.includes('name="viewport"') || html.includes("name='viewport'");
    if (!hasViewport) {
      roasts.push("No viewport meta tag? Mobile users are pinch-zooming to read your content. 📱");
      score -= 10;
    }

    // Check for favicon
    const hasFavicon = html.includes('rel="icon"') || html.includes("rel='icon'") || 
                       html.includes('rel="shortcut icon"');
    if (!hasFavicon) {
      roasts.push("No favicon? Your browser tab looks generic. Small detail, big impact.");
      score -= 5;
    }

    // Ensure score stays in bounds
    score = Math.max(0, Math.min(100, score));

    return NextResponse.json({
      score,
      roasts,
      wins,
      url,
    });

  } catch (error) {
    console.error('Roast error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze URL' },
      { status: 500 }
    );
  }
}
