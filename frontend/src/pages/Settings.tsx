export default function Settings() {
  return (
    <div className="min-h-screen bg-[#f5f7fb] text-[#172033] px-10.5 py-8.5 max-[800px]:px-4.5 max-[800px]:py-6">

      <header className="mb-7">
        <p className="m-0 mb-1.75 text-[10px] font-extrabold tracking-[1.3px] text-[#7c3aed]">
          CONFIGURATION
        </p>

        <h2 className="m-0 text-[28px] font-bold tracking-[-0.7px]">
          Settings
        </h2>

        <p className="text-[#667085] mt-1.75 mb-0 text-[13px]">
          Manage your Placement AI configuration.
        </p>
      </header>

      <div className="grid gap-4 max-w-200">

        {/* AI */}
        <section className="bg-white border border-[#e9edf4] rounded-[14px] overflow-hidden">

          <div className="px-5.5 py-5 border-b border-[#edf0f5]">
            <h3 className="m-0 text-base font-semibold">
              AI Engine
            </h3>

            <p className="m-0 mt-1.25 text-[#667085] text-[11px]">
              Current AI processing configuration.
            </p>
          </div>

          <div className="p-5.5 flex items-center justify-between gap-4">

            <div>
              <p className="m-0 text-xs font-bold text-[#344054]">
                Local Transformers.js
              </p>

              <p className="m-0 mt-1 text-[11px] text-[#667085]">
                AI processing is running locally.
              </p>
            </div>

            <span className="rounded-full px-2.5 py-1.5 bg-[#ecfdf3] text-[#16734a] text-[9px] font-extrabold uppercase">
              Active
            </span>

          </div>
        </section>

        {/* Application */}
        <section className="bg-white border border-[#e9edf4] rounded-[14px] overflow-hidden">

          <div className="px-5.5 py-5 border-b border-[#edf0f5]">
            <h3 className="m-0 text-base font-semibold">
              Application
            </h3>

            <p className="m-0 mt-1.25 text-[#667085] text-[11px]">
              Basic Placement AI information.
            </p>
          </div>

          <div className="p-5.5 grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">

            <div className="border border-[#edf0f5] rounded-[10px] p-3">
              <span className="block text-[#98a2b3] text-[10px] mb-1.25">
                Application
              </span>

              <strong className="text-xs text-[#344054]">
                Placement AI
              </strong>
            </div>

            <div className="border border-[#edf0f5] rounded-[10px] p-3">
              <span className="block text-[#98a2b3] text-[10px] mb-1.25">
                Backend
              </span>

              <strong className="text-xs text-[#344054]">
                API Connected
              </strong>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}