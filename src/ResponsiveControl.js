import { useDeviceType } from './useDeviceType';

const devices = [
    { name: 'Desktop', icon: 'desktop' },
    { name: 'Tablet', icon: 'tablet' },
    { name: 'Mobile', icon: 'smartphone' },
];

/**
 * ResponsiveControl — a device-type switcher for Gutenberg block inspectors.
 *
 * Usage (without resMode attribute):
 *   <ResponsiveControl label="Padding">...</ResponsiveControl>
 *
 * Usage (with optional resMode attribute):
 *   <ResponsiveControl label="Padding" setAttributes={setAttributes}>
 *     ...
 *   </ResponsiveControl>
 *
 * @param {string}        label          - Label shown beside the device buttons.
 * @param {ReactNode}     children       - Controls to render below the switcher.
 * @param {Function}      [setAttributes] - Optional block setAttributes. Provide
 *   only when you want to track resMode as a block attribute.
 */
const ResponsiveControl = ({ label, children, setAttributes }) => {
    const [deviceType, setDeviceType] = useDeviceType(setAttributes);

    return (
        <div className="native-control responsive-control">
            <div className="native-responsive-control">
                <div className="native-responsive-label">{label}</div>
                <div className="native-responsive-value">
                    <div className="native-responsive-device-selector">
                        {devices.map((device) => (
                            <button
                                key={device.name}
                                className={`native-responsive-device-button${
                                    deviceType === device.name ? ' active' : ''
                                }`}
                                onClick={() => setDeviceType(device.name)}
                                title={`${device.name} View`}
                            >
                                <span className={`dashicons dashicons-${device.icon}`} />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            <div className="native-responsive-control-content">{children}</div>
        </div>
    );
};

export default ResponsiveControl;
