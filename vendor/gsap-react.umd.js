/*!
 * @gsap/react 2.1.2 (UMD Browser Bundle)
 * https://gsap.com
 * Copyright 2008-2025, GreenSock. All rights reserved.
 */
(function (global, factory) {
    if (typeof exports === 'object' && typeof module !== 'undefined') {
        module.exports = factory(require('react'), require('gsap'));
    } else {
        global.GSAPReact = factory(global.React, global.gsap);
    }
})(typeof window !== 'undefined' ? window : this, function (React, gsapCore) {
    if (!React || !gsapCore) return {};
    var useEffect = React.useEffect;
    var useLayoutEffect = React.useLayoutEffect;
    var useRef = React.useRef;

    var useIsomorphicLayoutEffect = typeof document !== 'undefined' ? useLayoutEffect : useEffect;
    var isConfig = function (value) { return value && !Array.isArray(value) && typeof value === 'object'; };
    var emptyArray = [];
    var defaultConfig = {};
    var _gsap = gsapCore;

    var useGSAP = function (callback, dependencies) {
        if (dependencies === undefined) dependencies = emptyArray;
        var config = defaultConfig;
        if (isConfig(callback)) {
            config = callback;
            callback = null;
            dependencies = 'dependencies' in config ? config.dependencies : emptyArray;
        } else if (isConfig(dependencies)) {
            config = dependencies;
            dependencies = 'dependencies' in config ? config.dependencies : emptyArray;
        }
        if (callback && typeof callback !== 'function') {
            console.warn('First parameter must be a function or config object');
        }
        var scope = config.scope;
        var revertOnUpdate = config.revertOnUpdate;
        var mounted = useRef(false);
        var context = useRef(_gsap.context(function () {}, scope));
        var contextSafe = useRef(function (func) { return context.current.add(null, func); });
        var deferCleanup = dependencies && dependencies.length && !revertOnUpdate;

        if (deferCleanup) {
            useIsomorphicLayoutEffect(function () {
                mounted.current = true;
                return function () { return context.current.revert(); };
            }, emptyArray);
        }

        useIsomorphicLayoutEffect(function () {
            if (callback) context.current.add(callback, scope);
            if (!deferCleanup || !mounted.current) {
                return function () { return context.current.revert(); };
            }
        }, dependencies);

        return { context: context.current, contextSafe: contextSafe.current };
    };

    useGSAP.register = function (core) { _gsap = core; };
    useGSAP.headless = true;

    return { useGSAP: useGSAP };
});
