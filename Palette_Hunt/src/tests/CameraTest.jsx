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
            setError("Falha ao acessar a câmera: " + err.message);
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

    // desliga a câmera quando o componente sai da tela
    useEffect(() => stopCamera, []);

    return (
        <div>
            <h2>Camera</h2>

            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: "100%", maxWidth: "500px" }}
            />

            <div>
                {!active ? (
                    <button onClick={startCamera}>Ligar câmera</button>
                ) : (
                    <>
                        <button onClick={takePhoto}>Tirar foto</button>
                        <button onClick={stopCamera}>Desligar</button>
                    </>
                )}
            </div>

            {error && <p>{error}</p>}

            <canvas ref={canvasRef} style={{ display: "none" }} />
            {photo && (
                <img src={photo} alt="Foto tirada" style={{ width: "100%", maxWidth: "500px" }} />
            )}
        </div>
    );
}