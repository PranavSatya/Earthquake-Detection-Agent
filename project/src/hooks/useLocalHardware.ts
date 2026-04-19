import { useState, useEffect, useRef } from 'react';

export function useLocalHardware(ingestHardwareSample: (x: number, y: number, z: number) => void) {
  const [ipAddress, setIpAddress] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!ipAddress) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setIsConnected(false);
      return;
    }

    const poll = async () => {
      try {
        const res = await fetch(`http://${ipAddress}/data`);
        if (res.ok) {
          const data = await res.json();
          ingestHardwareSample(data.x, data.y, data.z);
          setIsConnected(true);
        } else {
          setIsConnected(false);
        }
      } catch (err) {
        setIsConnected(false);
      }
    };

    intervalRef.current = setInterval(poll, 100); // 10Hz polling
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [ipAddress, ingestHardwareSample]);

  return { ipAddress, setIpAddress, isConnected };
}
