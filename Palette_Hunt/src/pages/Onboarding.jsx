
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";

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
    const [showSplash, setShowSplash] = useState(true);
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();
    const splashRef = useRef(null);

    useEffect(() => {
        const splashTimer = window.setTimeout(() => setShowSplash(false), 2800);
        return () => window.clearTimeout(splashTimer);
    }, []);

    useLayoutEffect(() => {
        if (!showSplash || !splashRef.current) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const context = gsap.context(() => {
            const paletteLetters = gsap.utils.toArray(".splash-title-word:first-child .splash-title-letter");
            const huntLetters = gsap.utils.toArray(".splash-title-word:last-child .splash-title-letter");
            const swatches = gsap.utils.toArray(".splash-swatches span");
            if (!paletteLetters.length || !huntLetters.length || !swatches.length) return;

            const animation = gsap.timeline({ defaults: { ease: "power4.out" } });
            animation
                .fromTo(swatches,
                    { scale: 0.35, y: 14, autoAlpha: 0 },
                    { scale: 1, y: 0, autoAlpha: 1, duration: 0.36, stagger: 0.07, ease: "back.out(2)" })
                .fromTo(paletteLetters,
                    { y: 44, rotate: 12, scale: 0.7, autoAlpha: 0, filter: "blur(8px)" },
                    { y: 0, rotate: 0, scale: 1, autoAlpha: 1, filter: "blur(0px)", duration: 0.48, stagger: 0.075, ease: "back.out(1.8)" },
                    "+=0.12")
                .fromTo(huntLetters,
                    { y: 44, rotate: -12, scale: 0.7, autoAlpha: 0, filter: "blur(8px)" },
                    { y: 0, rotate: 0, scale: 1, autoAlpha: 1, filter: "blur(0px)", duration: 0.48, stagger: 0.075, ease: "back.out(1.8)" },
                    "+=0.22");
        }, splashRef);

        return () => context.revert();
    }, [showSplash]);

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

    if (showSplash) {
        return (
            <main ref={splashRef} className="onboarding splash-screen" aria-label="Palette Hunt">
                <div className="splash-brand" aria-label="PALETTE HUNT">
                    <div className="splash-swatches" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                        <span />
                        <span />
                    </div>
                    <h1 className="splash-title">
                        {["PALETTE", "HUNT."].map((word) => (
                            <span className="splash-title-word" key={word}>
                                {Array.from(word, (letter, index) => (
                                    <span className="splash-title-letter" key={`${letter}-${index}`}>{letter}</span>
                                ))}
                            </span>
                        ))}
                    </h1>
                </div>
            </main>
        );
    }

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
