import React, { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";

export interface FlyingParticle {
  id: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  image?: string;
}

export const triggerFlyToCart = (
  startX?: number,
  startY?: number,
  image?: string
) => {
  if (typeof window === "undefined") return;

  // Fallback start coordinates (center of screen if none provided)
  const finalX =
    startX !== undefined && startX > 0 ? startX : window.innerWidth / 2;
  const finalY =
    startY !== undefined && startY > 0 ? startY : window.innerHeight / 2;

  window.dispatchEvent(
    new CustomEvent("shopease:fly_to_cart", {
      detail: {
        startX: finalX,
        startY: finalY,
        image,
      },
    })
  );
};

export const FlyToCartAnimation: React.FC = () => {
  const [particles, setParticles] = useState<FlyingParticle[]>([]);

  useEffect(() => {
    const handleFly = (e: Event) => {
      const customEvent = e as CustomEvent<{
        startX: number;
        startY: number;
        image?: string;
      }>;
      const { startX, startY, image } = customEvent.detail || {};

      // Determine the cart icon destination on the screen
      const cartBtn = document.getElementById("navbar-cart-button");
      let targetX = window.innerWidth - 65;
      let targetY = 32;

      if (cartBtn) {
        const rect = cartBtn.getBoundingClientRect();
        targetX = rect.left + rect.width / 2;
        targetY = rect.top + rect.height / 2;
      }

      const id = `fly-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newParticle: FlyingParticle = {
        id,
        startX: startX || window.innerWidth / 2,
        startY: startY || window.innerHeight / 2,
        targetX,
        targetY,
        image,
      };

      setParticles((prev) => [...prev, newParticle]);

      // When the particle arrives at the destination (~650ms)
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("shopease:cart_badge_bounce"));
        setParticles((prev) => prev.filter((p) => p.id !== id));
      }, 650);
    };

    window.addEventListener("shopease:fly_to_cart", handleFly);
    return () => {
      window.removeEventListener("shopease:fly_to_cart", handleFly);
    };
  }, []);

  if (particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      {particles.map((p) => {
        const deltaX = p.targetX - p.startX;
        const deltaY = p.targetY - p.startY;

        return (
          <div
            key={p.id}
            style={
              {
                left: `${p.startX}px`,
                top: `${p.startY}px`,
                "--fly-dx": `${deltaX}px`,
                "--fly-dy": `${deltaY}px`,
              } as React.CSSProperties
            }
            className="absolute -translate-x-1/2 -translate-y-1/2 animate-fly-to-cart"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#17140d] border-2 border-[#d9a83e] shadow-[0_10px_25px_rgba(217,168,62,0.6)] flex items-center justify-center overflow-hidden p-1">
              {p.image ? (
                <img
                  src={p.image}
                  alt="Added product"
                  className="w-full h-full object-cover rounded-xl"
                />
              ) : (
                <ShoppingBag className="w-5 h-5 text-[#f5c542]" />
              )}
            </div>
          </div>
        );
      })}

      <style>{`
        @keyframes flyToCartKeyframes {
          0% {
            transform: translate(-50%, -50%) scale(1) rotate(0deg);
            opacity: 1;
          }
          40% {
            transform: translate(calc(var(--fly-dx) * 0.45), calc(var(--fly-dy) * 0.25 - 60px)) scale(1.15) rotate(15deg);
            opacity: 0.95;
          }
          80% {
            transform: translate(calc(var(--fly-dx) * 0.85), calc(var(--fly-dy) * 0.85 - 15px)) scale(0.6) rotate(5deg);
            opacity: 0.8;
          }
          100% {
            transform: translate(var(--fly-dx), var(--fly-dy)) scale(0.2) rotate(0deg);
            opacity: 0;
          }
        }
        .animate-fly-to-cart {
          animation: flyToCartKeyframes 0.65s cubic-bezier(0.2, 0.8, 0.25, 1) forwards;
        }
      `}</style>
    </div>
  );
};
