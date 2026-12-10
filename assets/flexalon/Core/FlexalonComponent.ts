import { _decorator, Component, Node } from 'cc';
const { ccclass, executeInEditMode } = _decorator;
/** Common API used by Flexalon components. */
@ccclass('Flexalon.FlexalonComponent')
@executeInEditMode
export class FlexalonComponent extends Component {
    protected _dirty = true;
    private _lastConfig = '';

    /**
     * Inspector can mutate nested Vec3 values without calling setters.
     * Observe a light signature in lateUpdate; never recompute Layout unless
     * an event, property change, or explicit MarkDirty invalidates it.
     */
    protected configurationChanged(): boolean {
        const parts: string[] = [];
        for (const key of Object.keys(this)) {
            if (key.startsWith('_') || key === 'node' || key === 'name') continue;
            const value = (this as unknown as Record<string, unknown>)[key];
            if (typeof value === 'number' || typeof value === 'string' || typeof value === 'boolean') {
                parts.push(key, String(value));
            } else if (value && typeof value === 'object') {
                const vec = value as { x?: unknown; y?: unknown; z?: unknown; w?: unknown };
                if (typeof vec.x === 'number' && typeof vec.y === 'number') {
                    parts.push(key, String(vec.x), String(vec.y), String(vec.z ?? ''), String(vec.w ?? ''));
                } else if (Array.isArray(value) && value.length <= 128) {
                    parts.push(key, JSON.stringify(value));
                }
            }
        }
        const signature = parts.join('|');
        if (signature === this._lastConfig) return false;
        this._lastConfig = signature;
        return true;
    }

    protected onEnable(): void { this.MarkDirty(); }
    protected onDisable(): void { this.MarkDirty(); }
    protected lateUpdate(): void {
        if (this.configurationChanged()) this.MarkDirty();
    }

    public MarkDirty(): void {
        this._dirty = true;
        // A container's Object, Modifier, Cloner, etc. can change its own layout.
        if (!this.node) return;
        if (!isLayoutComponent(this)) {
            const own = findActiveLayoutOwner(this.node);
            if (own) { own.MarkDirty(); return; }
        }
        // Notify the direct parent even when an item has just been excluded:
        // its old slot still needs to be removed. Never jump over plain nodes.
        findActiveLayoutOwner(this.node.parent)?.MarkDirty();
    }
    public ForceUpdate(): void { this.MarkDirty(); }
}

/** Structural lookup avoids a circular dependency on LayoutBase. */
function isLayoutComponent(component: FlexalonComponent): boolean {
    const candidate = component as FlexalonComponent & { arrangeChildren?: unknown; measureIntrinsic?: unknown };
    return typeof candidate.arrangeChildren === 'function' && typeof candidate.measureIntrinsic === 'function';
}
export function findActiveLayoutOwner(node: Node | null): FlexalonComponent | null {
    if (!node) return null;
    const components = node.getComponents(FlexalonComponent);
    for (let i = components.length - 1; i >= 0; i--) {
        const candidate = components[i];
        if (candidate.enabledInHierarchy && isLayoutComponent(candidate)) return candidate;
    }
    return null;
}
