import React from "react";
import { cn } from "@/lib/utils";

interface BlogPost {
  title: string;
  category: string;
  image: string;
  readTime?: string;
  href?: string;
}

const DEFAULT_POSTS: BlogPost[] = [
  {
    title: "The 2026 LinkedIn Algorithm Decoded: Hooks, Dwell Time & Reposts",
    category: "Organic Growth",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80",
    readTime: "5 min read",
  },
  {
    title: "How to Build a 10-Slide PDF Carousel in Under 2 Minutes",
    category: "Content Strategy",
    image:
      "https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=600&q=80",
    readTime: "4 min read",
  },
  {
    title: "From 0 to 50k Inbound Impressions: The Solo Founder Playbook",
    category: "Founder Brand",
    image:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=600&q=80",
    readTime: "7 min read",
  },
];

export function BlogCards({
  posts = DEFAULT_POSTS,
  className,
}: {
  posts?: BlogPost[];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center w-full py-8", className)}>
      {/* Header */}
      <div className="text-center max-w-xl mx-auto px-4">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
          Latest Insights & Guides
        </h2>
        <p className="text-sm text-slate-500 mt-2">
          Actionable frameworks on high-retention LinkedIn writing, carousel design, and B2B organic growth.
        </p>
      </div>

      {/* Cards Grid */}
      <div className="mt-10 flex flex-wrap justify-center gap-7 px-4 max-w-6xl w-full">
        {posts.map((post, i) => (
          <div
            key={i}
            className="group max-w-xs w-full bg-white rounded-2xl border border-slate-100 p-3 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="relative overflow-hidden rounded-xl aspect-[16/10] bg-slate-100">
                <img
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                />
              </div>
              <p className="text-xs text-[#1a7ff0] font-semibold mt-3.5 tracking-wide uppercase">
                {post.category}
              </p>
              <h3 className="text-base text-slate-900 font-semibold mt-1.5 leading-snug group-hover:text-[#1a7ff0] transition-colors">
                {post.title}
              </h3>
            </div>
            {post.readTime && (
              <p className="text-xs text-slate-400 font-medium mt-4 pt-3 border-t border-slate-100">
                {post.readTime}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default BlogCards;
