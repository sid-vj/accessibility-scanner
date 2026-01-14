
import React from 'react';

/**
 * Enterprise Torture Test Component
 * Designed to break static analysis tools with:
 * - Deep nesting
 * - Broken hierarchies
 * - Complex color inheritance
 * - Edge case Tailwind patterns
 */
export const EnterpriseTortureTest = () => {
    return (
        <div className="bg-slate-900 min-h-screen p-8">
            {/* 
         SCENARIO 1: Deep Inheritance 
         Text is white, background is slate-900 (defined 3 levels up)
         Expectation: PASS (Contrast 15.6:1)
      */}
            <div className="container mx-auto">
                <section className="wrapper">
                    <article>
                        <p className="text-white">
                            Standard inheritance check.
                        </p>
                    </article>
                </section>
            </div>

            {/* 
         SCENARIO 2: Broken Heading Hierarchy
         Expectation: FAILURE (Heading Order)
      */}
            <div className="bg-white p-4">
                <h1 className="text-black">Title</h1>
                <section>
                    <h4 className="text-gray-800">Skipped Level (h1 -&gt; h4)</h4>
                </section>
            </div>

            {/* 
         SCENARIO 3: Invalid List Structure
         Expectation: FAILURE (List Structure)
      */}
            <ul className="list-disc text-white">
                <li>Item 1</li>
                <div className="text-red-500">I shouldn't be here</div>
                <li>Item 2</li>
            </ul>

            {/* 
         SCENARIO 4: Broken Contrast (Explicit)
         Expectation: FAILURE (Contrast)
      */}
            <div className="bg-gray-200">
                <p className="text-gray-300">
                    Invisible text (200 on 300)
                </p>
            </div>

            {/* 
         SCENARIO 5: Edge Case - Opacity
         Expectation: UNKNOWN (Likely ignored or false pass if base color is good)
      */}
            <div className="bg-blue-500/10">
                <p className="text-blue-500">
                    Opacity challenge
                </p>
            </div>

            {/* 
         SCENARIO 6: Edge Case - Arbitrary Values
         Expectation: IGNORED (Parser likely doesn't resolve JIT values)
      */}
            <div className="bg-[#000000]">
                <p className="text-[#111111]">
                    Arbitrary hex challenge
                </p>
            </div>

            {/* 
         SCENARIO 7: CSS Variables
         Expectation: IGNORED
      */}
            <div className="bg-[var(--background)]">
                <p className="text-[var(--foreground)]">
                    CSS Variable challenge
                </p>
            </div>
        </div>
    );
};
