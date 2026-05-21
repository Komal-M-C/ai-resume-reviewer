"use client";

type UploadCardProps = {
  file: File | null;
  setFile: (file: File | null) => void;
  analyze: () => void;
  jobDescription: string;
  setJobDescription: (jd: string) => void;
  loading: boolean;
};

function formatFileSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UploadCard({
  file,
  setFile,
  jobDescription,
  setJobDescription,
  analyze,
  loading,
}: UploadCardProps) {
  const uploadedOn = file
    ? new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "--";

  return (
    <section className="card uploadSection">
      <div className="uploadLayout">
        <label className="dropZone" htmlFor="resumeUpload">
        <input
        id="resumeUpload"
        type="file"
        accept=".pdf,application/pdf"
        hidden
        onChange={(event) => {
            const selectedFile = event.target.files?.[0] ?? null;
            setFile(selectedFile);
        }}
        />

          <div className="dropIcon">☁️</div>
          <h3>Drag & drop your resume here</h3>
          <p>or click to browse</p>
          <span>Supports PDF Only</span>
        </label>

        <div className="uploadMeta">
         <h3>Job Description</h3>
            <p className="JDText">
                 Optional. If provided, the model will use both the resume and job description.
                 If not, it will use only the resume. Resume PDF is mandatory.
            </p>
            <textarea
            className="jdInput"
            value={jobDescription}
            placeholder="Paste the job description here..."
            rows={9}
            onChange={(e) => setJobDescription(e.target.value)}
            />
        </div>
        <div className="uploadMeta">
          <div className="fileSummary">
            <div className="fileIcon">📄</div>
            <div>
              <h3 className="filename">{file ? file.name : "No file selected"}</h3>
              <p className={file ? "successText" : "mutedText"}>
                {file ? "Uploaded successfully" : "Upload a file to begin"}
              </p>
            </div>
          </div>

          <div className="metaItem">
            <span>File size</span>
            <strong>{file ? formatFileSize(file.size) : "--"}</strong>
          </div>

          <div className="metaItem">
            <span>Uploaded on</span>
            <strong>{uploadedOn}</strong>
          </div>

          <button
            type="button"
            className="analyzeBtn"
            onClick={analyze}
            disabled={!file || loading}
          >
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </div>
      </div>
    </section>
  );
}