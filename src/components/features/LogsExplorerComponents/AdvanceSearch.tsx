const AdvanceSearch = () => {
  return (
    <div className="mt-4 rounded-xl border border-black/5 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">Advanced Search</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-black/60">
            ใช้ภาษา Lucene Search เพื่อความยืดหยุ่นสูงสุด
          </span>
        </div>
      </div>
    </div>
  );
};

export default AdvanceSearch;
