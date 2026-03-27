/**
 * useCamera — custom React hook
 * Manages webcam stream lifecycle
 */
import { useState, useRef, useCallback } from 'react';

export function useCamera() {
  const [cameraActive, setCameraActive]   = useState(false);
  const [error, setError]                 = useState(null);
  const streamRef                         = useRef(null);
  const videoRef                          = useRef(null);

  const startCamera = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch (err) {
      setError(err.message);
      console.error('Camera error:', err);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const toggleCamera = useCallback(async () => {
    if (cameraActive) stopCamera();
    else await startCamera();
  }, [cameraActive, startCamera, stopCamera]);

  return { videoRef, cameraActive, toggleCamera, stopCamera, error };
}
