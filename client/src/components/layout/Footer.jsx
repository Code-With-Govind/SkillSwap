import React from 'react';
import { Heart } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-gray-100 py-8 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
                <p className="text-gray-500 text-sm flex items-center gap-1">
                    Built with <Heart className="h-4 w-4 text-red-500 fill-current animate-pulse" /> for College Students
                </p>
                <p className="text-gray-400 text-xs mt-2">
                    © {new Date().getFullYear()} SkillSwap MVP. All rights reserved.
                </p>
            </div>
        </footer>
    );
};

export default Footer;
