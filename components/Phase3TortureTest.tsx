
import React from 'react';

export const Phase3TortureTest = () => {
    return (
        <div className="p-8">
            {/* 
         SCENARIO 1: The "Div Button" (Double Violation)
         Expectation: 
         - FAILURE: click-events-have-key-events (Has onClick, no onKeyDown)
         - FAILURE: interactive-supports-focus (Has onClick, no tabIndex)
      */}
            <div onClick={() => console.log('click')}>
                Bad Button
            </div>

            {/* 
         SCENARIO 2: Partial Accessibility
         Expectation:
         - FAILURE: interactive-supports-focus (Missing tabIndex)
         - PASS: click-events-have-key-events (Has onKeyDown)
      */}
            <span onClick={() => { }} onKeyDown={() => { }}>
                Keyboard Handled but Not Focusable
            </span>

            {/* 
         SCENARIO 3: Accessible Custom Button
         Expectation: PASS ALL
      */}
            <div
                role="button"
                tabIndex={0}
                onClick={() => { }}
                onKeyDown={() => { }}
            >
                Good Custom Button
            </div>

            {/* 
         SCENARIO 4: Bad Label (Floating)
         Expectation: FAILURE (label-has-associated-control)
      */}
            <div className="form-group">
                <label>Bad Label</label>
                <input type="text" />
            </div>

            {/* 
         SCENARIO 5: Explicit Label
         Expectation: PASS
      */}
            <div className="form-group">
                <label htmlFor="email">Email</label>
                <input id="email" type="text" />
            </div>

            {/* 
         SCENARIO 6: Implicit Nesting
         Expectation: PASS
      */}
            <label>
                Password
                <input type="password" />
            </label>
        </div>
    );
};
