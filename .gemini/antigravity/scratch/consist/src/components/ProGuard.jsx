import React from 'react';
import { Crown, Lock } from 'lucide-react';

export default function ProGuard({ children, title = 'Pro Feature', description = 'Upgrade to Pro to unlock.' }) {
    return (
        <div className="relative rounded-2xl overflow-hidden">
            {/* Blurred content */}
            <div className="blur-sm pointer-events-none select-none opacity-50">
                {children}
            </div>

            {/* Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm z-10 rounded-2xl border border-amber-500/20">
                <div className="text-center p-6">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center mx-auto mb-3">
                        <Crown className="w-7 h-7 text-amber-400" />
                    </div>
                    <h3 className="font-bold text-white mb-1">{title}</h3>
                    <p className="text-sm text-slate-400 mb-4 max-w-xs">{description}</p>
                    <button className="badge-pro inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm">
                        <Crown className="w-3.5 h-3.5" />
                        Upgrade to Pro
                    </button>
                </div>
            </div>
        </div>
    );
}
