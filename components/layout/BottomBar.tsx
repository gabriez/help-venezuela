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
    <div className="absolute border-[#726f6d] border-2 bottom-[6%] items-center min-w-fit z-100 left-[50%] translate-x-[-50%] gap-2 rounded-full flex bg-[#0f0f12]/80 p-3">
      <div className="flex items-center min-w-fit">
        <span className="relative flex h-3 w-3 mr-[10px]">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#12E200] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-[#12E200]"></span>
        </span>
        <span>{centerCount} centros registrados</span>
      </div>
      <div className="border-r border-[#726f6d] md:h-6 h-10 w-2" />
      <span className="flex text-(--color-error) font-bold min-w-fit">
        {requestCount} EMERGENCIAS ACTIVAS
      </span>
    </div>
  );
}
