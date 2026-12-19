/** The lo-fi "dummy" marketing page that sits (blurred) behind every login modal. */
export default function LandingBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none select-none bg-[#fafafa]">
      {/* nav */}
      <div className="flex h-[62px] items-center justify-between bg-[#f6f6f6] px-5 md:px-[44px]">
        <div className="h-[22px] w-[110px] rounded-[3px] bg-[#c9c9c9]" />
        <div className="hidden items-center gap-10 text-[13px] text-[#8a8a8a] md:flex">
          <span>Nav 1</span>
          <span>Nav 2</span>
          <span>Nav 3</span>
          <span>Nav 4</span>
        </div>
        <div className="flex items-center gap-4 whitespace-nowrap text-[13px] md:gap-6">
          <span className="text-[#6b6b6b]">Sign In</span>
          <span className="rounded-[6px] bg-ink px-4 py-2 font-medium text-white">Join as a Creator</span>
        </div>
      </div>

      {/* hero */}
      <div className="mx-auto flex max-w-[1440px] flex-col items-center px-6 pt-[86px] text-center">
        <p className="text-[11px] tracking-[0.12em] text-[#9a9a9a]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="mt-5 max-w-[700px] text-[34px] font-bold md:text-[56px] leading-[1.12] tracking-[-0.01em] text-[#2e2e2e]">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p className="mt-6 max-w-[540px] text-[16px] leading-6 text-[#6f6f6f]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until
          content is finalized.
        </p>
        <div className="mt-6 flex items-center gap-3 text-[14px]">
          <span className="rounded-[6px] bg-[#4a4a4a] px-5 py-2.5 font-medium text-white">Get Started</span>
          <span className="rounded-[6px] border border-[#d8d8d8] bg-white px-5 py-2.5 font-medium text-[#555]">
            Learn More
          </span>
        </div>
        <div className="mt-6 grid h-[460px] w-full max-w-[1000px] place-items-center bg-[#d9d9d9] text-[12px] tracking-wide text-[#8a8a8a]">
          IMAGE PLACEHOLDER
        </div>
        <div className="h-[100px]" />
      </div>
    </div>
  );
}
