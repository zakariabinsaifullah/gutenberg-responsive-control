import { useState, useEffect, useCallback, useRef } from '@wordpress/element';
import { dispatch, useSelect } from '@wordpress/data';

const STORAGE_KEY = 'grc_device_type';

const readStorage = () => {
    try {
        return localStorage.getItem(STORAGE_KEY) || 'Desktop';
    } catch {
        return 'Desktop';
    }
};

const writeStorage = (value) => {
    try {
        localStorage.setItem(STORAGE_KEY, value);
    } catch {}
};

/**
 * Hook to get and set the current responsive device type.
 *
 * Syncs with the WordPress editor store (core/editor) when available,
 * and falls back to localStorage so it works independently of setAttributes.
 *
 * @param {Function|null} setAttributes - Optional. Pass block's setAttributes to
 *   keep a `resMode` attribute in sync. Omit if you don't use resMode.
 * @returns {[string, Function]} [deviceType, setDeviceType]
 */
export const useDeviceType = (setAttributes = null) => {
    const setAttributesRef = useRef(setAttributes);
    setAttributesRef.current = setAttributes;

    const editorDeviceType = useSelect((select) => {
        try {
            const store = select('core/editor');
            return store?.getDeviceType?.() ?? null;
        } catch {
            return null;
        }
    }, []);

    const [deviceType, setDeviceTypeState] = useState(
        () => editorDeviceType || readStorage()
    );

    // Keep a ref so effects can read the latest value without stale closures.
    const deviceTypeRef = useRef(deviceType);
    deviceTypeRef.current = deviceType;

    // When the WordPress editor changes device (e.g. via the top toolbar),
    // pull that change into local state and localStorage.
    useEffect(() => {
        if (editorDeviceType && editorDeviceType !== deviceTypeRef.current) {
            setDeviceTypeState(editorDeviceType);
            writeStorage(editorDeviceType);
        }
    }, [editorDeviceType]);

    // Optionally sync the resMode block attribute when deviceType changes.
    useEffect(() => {
        if (typeof setAttributesRef.current === 'function') {
            setAttributesRef.current({ resMode: deviceType });
        }
    }, [deviceType]);

    const setDeviceType = useCallback((newDeviceType) => {
        // Update local state and localStorage immediately so the UI is instant.
        setDeviceTypeState(newDeviceType);
        writeStorage(newDeviceType);

        // Best-effort: sync the WordPress editor preview mode.
        try {
            dispatch('core/editor').setDeviceType(newDeviceType);
        } catch {}

        // Optional: persist to block attribute.
        if (typeof setAttributesRef.current === 'function') {
            setAttributesRef.current({ resMode: newDeviceType });
        }
    }, []);

    return [deviceType, setDeviceType];
};
