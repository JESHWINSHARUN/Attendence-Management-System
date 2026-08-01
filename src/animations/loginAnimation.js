import { gsap } from "./gsap.config";

export const animateLoginPage = (containerRef, formRef, orb1Ref, orb2Ref) => {
    const tl = gsap.timeline();

    // 3D floating orbs
    gsap.to(orb1Ref.current, {
        rotationY: 360, rotationX: 15,
        duration: 8, repeat: -1, ease: "none",
        transformPerspective: 800,
    });

    gsap.to(orb2Ref.current, {
        rotationY: -360, rotationX: -20,
        duration: 12, repeat: -1, ease: "none",
        transformPerspective: 800,
        delay: 2,
    });

    // Form entrance
    tl.fromTo(containerRef.current,
        { opacity: 0 }, { opacity: 1, duration: 0.5 })
        .fromTo(formRef.current,
            { y: 80, opacity: 0, rotationX: 15, transformPerspective: 1000 },
            { y: 0, opacity: 1, rotationX: 0, duration: 0.9, ease: "back.out(1.4)" }
        );
};
