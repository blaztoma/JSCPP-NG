/** Serializable graphics protocol. The interpreter owns data, the host owns rendering. */
export interface PlotSeries {
    id: number;
    type: 'line' | 'scatter' | 'bar' | 'fill';
    x: number[];
    y: number[];
    color: number;
    width: number;
}
export interface PlotFigure {
    id: number;
    title: string;
    xlabel: string;
    ylabel: string;
    grid: boolean;
    xticks: number[];
    yticks: number[];
    xticklabels: string[];
    yticklabels: string[];
    series: PlotSeries[];
}
export type PlotEvent = {type: 'draw'; figure: PlotFigure}
    | {type: 'show'; figures: PlotFigure[]}
    | {type: 'save'; figure: PlotFigure; path: string};
export interface PlotHost {
    /** A promise suspends the interpreted call until rendering/export completes. */
    onEvent(event: PlotEvent): void | Promise<void>;
    maxFigures?: number;
    maxPoints?: number;
}
