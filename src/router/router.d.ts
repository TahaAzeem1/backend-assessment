type RouteHandler = (params: Record<string, string>) => string;
type RouterConfig = {
    viewEl: HTMLElement;
    routes: Record<string, RouteHandler>;
    defaultRoute: string;
    onAfterRender?: () => void;
};
export declare function initRouter(config: RouterConfig): {
    start: () => void;
};
export {};
//# sourceMappingURL=router.d.ts.map