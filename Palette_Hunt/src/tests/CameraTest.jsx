import { useEffect, useRef, useState } from "react";

export default function CameraTest() {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const [active, setActive] = useState(false);
    const [photo, setPhoto] = useState(null);
    const [error, setError] = useState("");

    const stopCamera = () => {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
        setActive(false);
    };

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: "environment" } },
                audio: false,
            });
            streamRef.current = mediaStream;
            videoRef.current.srcObject = mediaStream;
            setActive(true);
            setError("");
        } catch (err) {
            setError("Camera access failed: " + err.message);
        }
    };

    const takePhoto = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !video.videoWidth) return;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d").drawImage(video, 0, 0);
        setPhoto(canvas.toDataURL("image/png"));
    };

    // turns the camera on automatically when the app opens
    useEffect(() => {
        let cancelled = false;

        const init = async () => {
            try {
                const mediaStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: { ideal: "environment" } },
                    audio: false,
                });

                if (cancelled) {
                    mediaStream.getTracks().forEach((t) => t.stop());
                    return;
                }

                streamRef.current = mediaStream;
                videoRef.current.srcObject = mediaStream;
                setActive(true);
                setError("");
            } catch (err) {
                if (!cancelled) setError("Camera access failed: " + err.message);
            }
        };

        init();

        return () => {
            cancelled = true;
            stopCamera();
        };
    }, []);

    return (
        <div>
            <h2>Camera Test</h2>

            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: "100%", maxWidth: "500px" }}
            />

            <div>
                {active ? (
                    <>
                        <button onClick={takePhoto}>Take Photo</button>
                        <button onClick={stopCamera}>Stop Camera</button>
                    </>
                ) : (
                    <button onClick={startCamera}>Start Camera</button>
                )}
            </div>

            {error && <p>{error}</p>}

            <canvas ref={canvasRef} style={{ display: "none" }} />
            {photo && (
                <img
                    src={photo}
                    alt="Captured photo"
                    style={{ width: "100%", maxWidth: "500px" }}
                />
            )}
        </div>
    );
}