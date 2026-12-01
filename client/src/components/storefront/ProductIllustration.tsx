import React from "react";
import type { ProductVisualKind } from "../../data/mockStorefront";

interface ProductIllustrationProps {
  kind: ProductVisualKind;
  className?: string;
  withShadow?: boolean;
}

export const ProductIllustration: React.FC<ProductIllustrationProps> = ({
  kind,
  className = "w-full h-full",
  withShadow = true,
}) => {
  const renderArtwork = () => {
    switch (kind) {
      case "denim-jacket":
        return (
          <svg viewBox="0 0 220 200" fill="none" className="w-full h-full">
            <path
              d="M66 28L92 22C98 34 122 34 128 22L154 28L188 58L174 146L154 146L150 76V174H70V76L66 146H46L32 58L66 28Z"
              fill="#355787"
            />
            <path d="M92 22L110 42L128 22" stroke="#1E3557" strokeWidth="2.5" strokeLinejoin="round" />
            <line x1="110" y1="42" x2="110" y2="174" stroke="#243E63" strokeWidth="2" />
            <rect x="78" y="96" width="24" height="28" rx="3" stroke="#E5ECF6" strokeWidth="1.5" strokeDasharray="3 3" />
            <rect x="118" y="96" width="24" height="28" rx="3" stroke="#E5ECF6" strokeWidth="1.5" strokeDasharray="3 3" />
          </svg>
        );
      case "sneakers":
        return (
          <svg viewBox="0 0 220 140" fill="none" className="w-full h-full">
            <path
              d="M32 92C36 68 58 58 76 58L102 36C108 32 118 36 126 48C144 64 176 74 190 86C194 90 194 98 188 102H34C30 100 30 96 32 92Z"
              fill="#C82829"
            />
            <path d="M30 96H192C194 104 190 112 180 114H40C30 112 28 104 30 96Z" fill="#FFFFFF" />
            <path d="M36 112H184" stroke="#E2DED4" strokeWidth="3" strokeLinecap="round" />
            <path d="M104 44L124 62M94 52L114 70" stroke="#F7E4E4" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        );
      case "watch":
        return (
          <svg viewBox="0 0 160 200" fill="none" className="w-full h-full">
            <rect x="62" y="12" width="36" height="46" rx="8" fill="#232428" />
            <rect x="62" y="142" width="36" height="46" rx="8" fill="#232428" />
            <rect x="44" y="54" width="72" height="92" rx="22" fill="#17181A" />
            <rect x="50" y="60" width="60" height="80" rx="17" fill="#0E0F11" stroke="#4D4E52" strokeWidth="2" />
            <circle cx="80" cy="100" r="22" stroke="#3D3E42" strokeWidth="1.5" />
            <line x1="80" y1="100" x2="80" y2="84" stroke="#E8E4DC" strokeWidth="2" strokeLinecap="round" />
            <line x1="80" y1="100" x2="92" y2="108" stroke="#8A6A3E" strokeWidth="2" strokeLinecap="round" />
            <circle cx="80" cy="100" r="2.5" fill="#FFFFFF" />
            <rect x="116" y="88" width="5" height="16" rx="2" fill="#6B6860" />
          </svg>
        );
      case "tee-navy":
        return (
          <svg viewBox="0 0 200 180" fill="none" className="w-full h-full">
            <path
              d="M66 26L86 20C92 32 108 32 114 20L134 26L170 52L154 84L138 74V156H62V74L46 84L30 52L66 26Z"
              fill="#2B394F"
            />
            <path d="M86 20C92 32 108 32 114 20" stroke="#1D2738" strokeWidth="2.5" />
          </svg>
        );
      case "tee-ivory":
        return (
          <svg viewBox="0 0 200 180" fill="none" className="w-full h-full">
            <path
              d="M66 26L86 20C92 32 108 32 114 20L134 26L170 52L154 84L138 74V156H62V74L46 84L30 52L66 26Z"
              fill="#DFD6C5"
            />
            <path d="M86 20C92 32 108 32 114 20" stroke="#C5BAA5" strokeWidth="2.5" />
          </svg>
        );
      case "tee-blush":
        return (
          <svg viewBox="0 0 200 180" fill="none" className="w-full h-full">
            <path
              d="M66 26L86 20C92 32 108 32 114 20L134 26L170 52L154 84L138 74V156H62V74L46 84L30 52L66 26Z"
              fill="#E8B8BA"
            />
            <path d="M86 20C92 32 108 32 114 20" stroke="#D19B9E" strokeWidth="2.5" />
          </svg>
        );
      case "headphones":
      case "earphones":
      case "earbuds":
        return (
          <svg viewBox="0 0 200 180" fill="none" className="w-full h-full">
            <path
              d="M44 108V88C44 54 68 30 100 30C132 30 156 54 156 88V108"
              stroke="#222428"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <rect x="30" y="96" width="28" height="52" rx="14" fill="#17181A" />
            <rect x="142" y="96" width="28" height="52" rx="14" fill="#17181A" />
            <rect x="52" y="102" width="10" height="40" rx="5" fill="#46484D" />
            <rect x="138" y="102" width="10" height="40" rx="5" fill="#46484D" />
            <circle cx="44" cy="122" r="5" fill="#8A6A3E" />
            <circle cx="156" cy="122" r="5" fill="#8A6A3E" />
          </svg>
        );
      case "wallet":
      case "cable":
        return (
          <svg viewBox="0 0 200 160" fill="none" className="w-full h-full">
            <rect x="36" y="42" width="128" height="84" rx="14" fill="#6F4C2B" />
            <rect x="44" y="50" width="112" height="68" rx="10" stroke="#8F6740" strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M116 74H164V96H116C110 96 106 91 106 85C106 79 110 74 116 74Z" fill="#593B1F" />
            <circle cx="122" cy="85" r="4" fill="#D5B888" />
          </svg>
        );
      case "sunglasses":
        return (
          <svg viewBox="0 0 200 140" fill="none" className="w-full h-full">
            <rect x="28" y="52" width="60" height="40" rx="12" fill="#17181A" />
            <rect x="112" y="52" width="60" height="40" rx="12" fill="#17181A" />
            <path d="M88 64C94 58 106 58 112 64" stroke="#17181A" strokeWidth="6" strokeLinecap="round" />
            <line x1="20" y1="62" x2="32" y2="62" stroke="#8A6A3E" strokeWidth="4" strokeLinecap="round" />
            <line x1="168" y1="62" x2="180" y2="62" stroke="#8A6A3E" strokeWidth="4" strokeLinecap="round" />
          </svg>
        );
      case "dress":
        return (
          <svg viewBox="0 0 200 200" fill="none" className="w-full h-full">
            <path d="M74 28L90 26L100 54L110 26L126 28L134 74L160 166H40L66 74L74 28Z" fill="#B98A68" />
            <line x1="66" y1="74" x2="134" y2="74" stroke="#8A6A3E" strokeWidth="3" />
          </svg>
        );
      case "blazer":
        return (
          <svg viewBox="0 0 200 190" fill="none" className="w-full h-full">
            <path d="M62 28L92 22L100 72L108 22L138 28L168 58L154 148H138L136 80V166H64V80L62 148H46L32 58L62 28Z" fill="#2E2D2B" />
            <path d="M84 24L100 72L116 24" stroke="#8A6A3E" strokeWidth="2" />
            <circle cx="100" cy="108" r="3" fill="#8A6A3E" />
          </svg>
        );
      case "loafers":
        return (
          <svg viewBox="0 0 220 140" fill="none" className="w-full h-full">
            <path d="M34 94C38 74 62 66 86 64L122 52C146 66 178 76 190 88C194 94 190 102 180 104H36C30 102 30 98 34 94Z" fill="#9E7E5D" />
            <path d="M32 102H186V110H36C32 110 30 106 32 102Z" fill="#3B3126" />
          </svg>
        );
      case "kettle":
        return (
          <svg viewBox="0 0 200 180" fill="none" className="w-full h-full">
            <path d="M64 62H136L146 146H54L64 62Z" fill="#232428" />
            <rect x="74" y="48" width="52" height="14" rx="4" fill="#17181A" />
            <circle cx="100" cy="42" r="6" fill="#8A6A3E" />
            <path d="M138 76C160 76 164 114 144 128" stroke="#6F4C2B" strokeWidth="8" strokeLinecap="round" />
            <path d="M62 118C44 106 42 74 30 68" stroke="#232428" strokeWidth="7" strokeLinecap="round" />
          </svg>
        );
      case "lamp":
        return (
          <svg viewBox="0 0 180 190" fill="none" className="w-full h-full">
            <path d="M56 36H124L138 86H42L56 36Z" fill="#E8DEC9" />
            <rect x="86" y="86" width="8" height="68" fill="#8A6A3E" />
            <rect x="58" y="154" width="64" height="10" rx="5" fill="#17181A" />
          </svg>
        );
      case "keyboard":
        return (
          <svg viewBox="0 0 220 140" fill="none" className="w-full h-full">
            <rect x="24" y="44" width="172" height="62" rx="10" fill="#232428" />
            <rect x="34" y="54" width="152" height="42" rx="6" fill="#35373C" />
            <rect x="40" y="60" width="18" height="10" rx="2" fill="#8A6A3E" />
            <rect x="62" y="60" width="118" height="10" rx="2" fill="#F5F1E9" />
            <rect x="40" y="76" width="140" height="10" rx="2" fill="#DFD9CE" />
          </svg>
        );
      case "deals-badge":
        return (
          <svg viewBox="0 0 160 160" fill="none" className="w-full h-full">
            <circle cx="80" cy="80" r="46" fill="#8A6A3E" />
            <text
              x="80"
              y="92"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="40"
              fontWeight="500"
              fontFamily="Inter, sans-serif"
            >
              %
            </text>
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 160 160" fill="none" className="w-full h-full">
            <rect x="40" y="40" width="80" height="80" rx="18" fill="#8A6A3E" />
          </svg>
        );
    }
  };

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        {renderArtwork()}
      </div>
      {withShadow && (
        <div
          aria-hidden="true"
          className="w-[58%] h-2.5 rounded-full bg-[#17181A]/12 blur-[3px] -mt-2 shrink-0"
        />
      )}
    </div>
  );
};
