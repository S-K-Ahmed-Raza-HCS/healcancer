import React from 'react';

export default function FeedbackButton() {
  return (
    <div className="fixed right-0 top-1/2 -translate-y-1/2 z-50 hidden md:block">
      <div className="bg-[#FF5A5F] text-white font-bold py-3 px-1 rounded-l-md [writing-mode:vertical-lr] rotate-180 cursor-pointer hover:bg-[#E0484D] transition-colors shadow-lg text-sm tracking-wide">
        Feedback
      </div>
    </div>
  );
}
