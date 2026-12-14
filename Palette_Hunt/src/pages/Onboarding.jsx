
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import discoverImage from "../assets/onboarding/discover.png";
import exploreImage from "../assets/onboarding/explore.png";
import createImage from "../assets/onboarding/create.png";

const slides = [
    {
        image: discoverImage,
        label: "DISCOVER",
        description: "街の色を、見つける。",
    },
    {
        image: exploreImage,
        label: "EXPLORE",
        description: "地図を、彩る。",
    },
    {
        image: createImage,
        label: "CREATE",
        description: "色を、組み合わせる。",
    },
];

export default function Onboarding() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();

    const isLastSlide = currentSlide === slides.length - 1;

    function handleNext() {
        if (isLastSlide) {
            navigate("/home");
        } else {
            setCurrentSlide((previous) => previous + 1);
        }
    }

    function handleSkip() {
        navigate("/home");
    }

    const slide = slides[currentSlide];

    return (
        <main className="onboarding">
            <section
                className="onboarding-content"
                data-slide={currentSlide}
            >
                <button className="skip-button" onClick={handleSkip}>
                    Skip
                </button>

                <img
                    className="onboarding-image"
                    src={slide.image}
                    alt={slide.label}
                />

                <h2 className="onboarding-label">
                    {slide.label}
                </h2>

                <h3 className="onboarding-description">
                    {slide.description}
                </h3>

                <div className="onboarding-dots">
                    {slides.map((item, index) => (
                        <button
                            key={item.label}
                            className={
                                index === currentSlide
                                    ? "dot active"
                                    : "dot"
                            }
                            onClick={() => setCurrentSlide(index)}
                            aria-label={`Go to slide ${index + 1}`}
                        />
                    ))}
                </div>

                <button className="onboarding-next" onClick={handleNext}>
                    {isLastSlide ? "START" : "NEXT"}
                </button>
            </section>
        </main>
    );
}
