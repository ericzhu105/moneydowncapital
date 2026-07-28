export default function SessionRecording() {
  return (
    <section className="session-recording" aria-labelledby="session-recording-title">
      <div className="session-recording__header">
        <div>
          <p className="session-recording__eyebrow">Session media</p>
          <h2 id="session-recording-title">July 28 investing session</h2>
        </div>
        <span className="session-recording__duration">03:11 · compressed 480p</span>
      </div>

      <div className="session-recording__frame">
        <video
          controls
          playsInline
          preload="metadata"
          poster="/session-july-28-2026-poster.jpg"
          aria-label="Recording of the July 28, 2026 investing session"
        >
          <source src="/session-july-28-2026.mp4" type="video/mp4" />
          Your browser does not support embedded video.
        </video>
      </div>

      <p className="session-recording__caption">
        Recorded July 28, 2026. The media is presented as session context and is
        separate from the July 26 performance statement.
      </p>
    </section>
  );
}
