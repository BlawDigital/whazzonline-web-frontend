import { policySections, cookieData3Col, cookieData2Col } from '../data/data';
import ClauseList from './ClauseList';
import AppFooter from '../../../features/onboarding/components/layout/AppFooter';
import AppHeader from '../../../components/layout/AppHeader';
export default function PrivacyPolicyView() {
  return (
    <div className="relative w-full max-w-382 bg-white mx-auto font-['Inter'] text-[#1C1C1C]">
     <AppHeader />
      {/*  Frame 2147228649: Main Container */}
      <main className="flex flex-col items-start py-12.5 gap-12 w-full bg-white border-[0.5px] border-black/10">

        <h1 className="w-full pl-8 pr-5 font-poppins font-medium text-[40px] leading-15 tracking-[-1px] text-[#1C1C1C]">
          Vendor Terms and Conditions
        </h1>

        {/* Role Copy Block 1 */}
        <section className="flex flex-col items-start pl-12.5 pr-5 gap-3.5 w-full">
          <h2 className="font-bold text-[32px] leading-12 tracking-[-0.8px] text-[#1C1C1C] w-full">
            {policySections[0].title}
          </h2>
          <ClauseList text={policySections[0].description} />
        </section>

        {/* Role Copy Block 2 */}
        <section className="flex flex-col items-start pl-12.5 pr-5 gap-3.5 w-full">
          <h2 className="font-bold text-[32px] leading-12 tracking-[-0.8px] text-[#1C1C1C] w-full">
            {policySections[1].title}
          </h2>
          <ClauseList text={policySections[1].description} />
        </section>

        {/* Role Copy Block 3: Contains 3-Column Table */}
        <section className="flex flex-col items-start pl-12.5 pr-5 gap-5 w-full max-w-359.75">
          <h2 className="font-bold text-[32px] leading-12 tracking-[-0.8px] text-[#1C1C1C] w-full">
            {policySections[2].title}
          </h2>
          <ClauseList text={policySections[2].description} />

          <div className="w-full max-w-347.25 bg-white/[0.002] border border-[#E5E7EB] shadow-xs rounded-xl overflow-x-auto">
            <div className="w-346.75 bg-white flex flex-col items-start">

              <div className="flex flex-row justify-center items-start gap-15 w-346.75 h-13.5 bg-[#27AE60]/4 -my-px">
                <div className="flex flex-col items-start px-6 py-4 w-88">
                  <span className="font-semibold text-sm leading-5.25 tracking-[-0.001em] text-[#1C1C1C]">Model</span>
                </div>
                <div className="flex flex-col items-start px-6 py-4 w-115.75">
                  <span className="font-semibold text-sm leading-5.25 tracking-[0.003em] text-[#1C1C1C]">Who handles packing and delivery</span>
                </div>
                <div className="flex flex-col items-start px-6 py-4 w-112.75">
                  <span className="font-semibold text-sm leading-5.25 tracking-[0.006em] text-[#1C1C1C]">Your obilgations</span>
                </div>
              </div>

              <div className="flex flex-col items-start w-346.75">
                {cookieData3Col.map((row, index) => (
                  <div
                    key={index}
                    className={`flex flex-row justify-center items-start gap-15 w-346.75 border-t border-[#F3F4F6] -my-px ${index % 2 === 1 ? 'bg-[#27AE60]/4' : 'bg-white'}`}
                  >
                    <div className="flex flex-col items-start px-6 py-4 w-88">
                      <span className="font-medium text-sm leading-5.25 text-[#1C1C1C]">{row.model}</span>
                    </div>
                    <div className="flex flex-col items-start px-6 py-4 w-115.75">
                      <span className="font-normal text-sm leading-5.5 text-[#545454]">{row.description}</span>
                    </div>
                    <div className="flex flex-col items-start px-6 py-4 w-112.75">
                      <span className="font-normal text-sm leading-5.5 text-[#545454]">{row.examples}</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </section>

        {/* Role Copy Block 4 */}
        <section className="flex flex-col items-start pl-12.5 pr-5 gap-3.5 w-full">
          <h2 className="font-bold text-[32px] leading-12 tracking-[-0.8px] text-[#1C1C1C] w-full">
            {policySections[3].title}
          </h2>
          <ClauseList text={policySections[3].description} />
        </section>

        {/* Role Copy Block 5: Contains 2-Column Table */}
        <section className="flex flex-col items-start pl-12.5 pr-5 gap-5 w-full max-w-359.75">
          <h2 className="font-bold text-[32px] leading-12 tracking-[-0.8px] text-[#1C1C1C] w-full">
            {policySections[4].title}
          </h2>
          <ClauseList text={policySections[4].description} />

          <div className="w-full max-w-347.25 bg-white/[0.002] border border-[#E5E7EB] shadow-xs rounded-xl overflow-x-auto">
            <div className="w-346.75 bg-white flex flex-col items-start">

              <div className="flex flex-row justify-center items-start gap-15 w-346.75 h-13.5 bg-[#27AE60]/4 -my-px">
                <div className="flex flex-col items-start px-6 py-4 w-2xl">
                  <span className="font-semibold text-sm leading-5.25 tracking-[-0.001em] text-[#1C1C1C]">Metric</span>
                </div>
                <div className="flex flex-col items-start px-6 py-4 w-163.25">
                  <span className="font-semibold text-sm leading-5.25 tracking-[0.003em] text-[#1C1C1C]">Target</span>
                </div>
              </div>

              <div className="flex flex-col items-start w-346.75">
                {cookieData2Col.map((row, index) => (
                  <div
                    key={index}
                    className={`flex flex-row justify-center items-start gap-15 w-346.75 border-t border-[#F3F4F6] -my-px ${index % 2 === 1 ? 'bg-[#27AE60]/4' : 'bg-white'}`}
                  >
                    <div className="flex flex-col items-start px-6 py-4 w-2xl">
                      <span className="font-medium text-sm leading-5.25 text-[#1C1C1C]">{row.metric}</span>
                    </div>
                    <div className="flex flex-col items-start px-6 py-4 w-163.25">
                      <span className="font-normal text-sm leading-5.5 text-[#545454]">{row.description}</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

          {/* Text that continues after the table (5.3 - 5.5) */}
          <ClauseList text={policySections[4].subtitle} />
        </section>

        {/* Role Copy Block 6 */}
        <section className="flex flex-col items-start pl-12.5 pr-5 gap-3.5 w-full">
          <h2 className="font-bold text-[32px] leading-12 tracking-[-0.8px] text-[#1C1C1C] w-full">
            {policySections[5].title}
          </h2>
          <ClauseList text={policySections[5].description} />

          <p className="font-normal text-[16px] text-[#545454]">Last updated: 24 October 2026</p>
        </section>

      </main>
      <AppFooter  />
    </div>
  );
}