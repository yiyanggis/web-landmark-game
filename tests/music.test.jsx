import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { useMusic } from "../src/hooks/useMusic";

test("Skyline Stroll loops after interaction and remembers mute across visits", async () => {
  const saved = new Map();
  const source = { connect:vi.fn(), start:vi.fn() };
  const close = vi.fn(async () => {});
  vi.stubGlobal("localStorage", {getItem:key=>saved.get(key),setItem:(key,v)=>saved.set(key,v)});
  vi.stubGlobal("fetch", vi.fn(async () => ({arrayBuffer:async () => new ArrayBuffer(8)})));
  vi.stubGlobal("AudioContext", class {
    close = close;
    createGain() { return {gain:{setTargetAtTime:vi.fn()},connect:vi.fn()}; }
    createBufferSource() { return source; }
    async decodeAudioData() { return {}; }
  });
  try {
    const hook = renderHook(useMusic);
    window.dispatchEvent(new Event("pointerup"));
    await waitFor(() => expect(source.start).toHaveBeenCalledWith(0,0.5));
    expect(source).toMatchObject({loop:true,loopStart:0.5,loopEnd:40.5});
    act(() => hook.result.current.toggle());
    expect(close).toHaveBeenCalled();
    hook.unmount();
    const again = renderHook(useMusic);
    expect(again.result.current.enabled).toBe(false);
    again.unmount();
  } finally { vi.unstubAllGlobals(); }
});
