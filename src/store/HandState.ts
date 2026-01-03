import { create } from 'zustand';

interface HandState {
    position: [number, number, number];
    isPinching: boolean;
    isGrabbing: boolean;
    pinchDistance: number;
    setHandState: (position: [number, number, number], isPinching: boolean, isGrabbing: boolean, pinchDistance: number) => void;
}

export const useHandStore = create<HandState>((set) => ({
    position: [0, 0, 0],
    isPinching: false,
    isGrabbing: false,
    pinchDistance: 0,
    setHandState: (position, isPinching, isGrabbing, pinchDistance) => set({ position, isPinching, isGrabbing, pinchDistance }),
}));
