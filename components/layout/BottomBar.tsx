"use client";

interface BottomBarProps {
  centerCount: number;
  requestCount: number;
}

export default function BottomBar({
  centerCount,
  requestCount,
}: BottomBarProps) {
  return (
    <></>
    // <div className="absolute bottom-[calc(6%+var(--safe-bottom))] left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 rounded-full border-2 border-[#726f6d] bg-[#0f0f12]/80 px-4 py-2.5 text-sm md:text-base whitespace-nowrap">
    // 	<div className="flex items-center gap-2">
    // 		<span className="relative flex h-2.5 w-2.5">
    // 			<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#12E200] opacity-75"></span>
    // 			<span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#12E200]"></span>
    // 		</span>
    // 		<span className="text-on-surface" suppressHydrationWarning>
    // 			{centerCount} centros
    // 		</span>
    // 	</div>
    // 	<span className="w-px h-5 bg-[#726f6d]" aria-hidden="true" />
    // 	<span className="font-bold text-(--color-error)" suppressHydrationWarning>
    // 		{requestCount} EMERGENCIAS
    // 	</span>
    // </div>
  );
}
