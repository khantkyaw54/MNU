
import { useEffect, useRef, useState } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";

export default function GoogleMap() {
    const mapRef = useRef(null);
    const [message, setMessage] = useState("Loading map...");

    useEffect(() => {
        async function loadMap() {
            try {
                setOptions({
                    key: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
                });

                const { Map } = await importLibrary("maps");

                const tokyo = {
                    lat: 35.6812,
                    lng: 139.7671,
                };

                new Map(mapRef.current, {
                    center: tokyo,
                    zoom: 13,
                    mapTypeControl: false,
                    streetViewControl: false,
                });

                setMessage("Google Map loaded successfully!");
            } catch (error) {
                console.error("Google Maps error:", error);
                setMessage("Map loading failed. Check the console.");
            }
        }

        loadMap();
    }, []);

    return (
        <div>
            <h2>PALETTE HUNT Map Myat thandar</h2>
            <p>{message}</p>

            <div
                ref={mapRef}
                style={{
                    width: "100%",
                    height: "450px",
                    borderRadius: "12px",
                }}
            />
        </div>
    );
}
