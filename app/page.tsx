'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  const router = useRouter();
  const [isSignupMode, setIsSignupMode] = useState(false);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState<'Developer' | 'Manager' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDeveloperOption, setShowDeveloperOption] = useState(false);
  const [showDeveloperInfo, setShowDeveloperInfo] = useState(false);
  const mainPathRef = useRef<SVGPathElement>(null);
  const branch1PathRef = useRef<SVGPathElement>(null);
  const branch2PathRef = useRef<SVGPathElement>(null);
  
  // Grid configuration
  const GRID_START = 40;
  const GRID_STEP = 45;
  const snapToGrid = (val: number) => Math.round((val - GRID_START) / GRID_STEP) * GRID_STEP + GRID_START;

  // Aligned to grid rows: 265 (Row 5), 400 (Row 8), 535 (Row 11)
  const mainPaths = useMemo(
    () => [
      `M ${GRID_START},265 L 1380,265`, 
      `M ${GRID_START},400 L 1380,400`, 
      `M ${GRID_START},535 L 1380,535`
    ],
    []
  );
  
  const [branchPathD, setBranchPathD] = useState('');
  const [branchPathD2, setBranchPathD2] = useState('');
  const [branchLabelPos, setBranchLabelPos] = useState({ x: 0, y: 0, mergeX: 0, mergeY: 0 });
  const [branchLabelPos2, setBranchLabelPos2] = useState({ x: 0, y: 0, mergeX: 0, mergeY: 0 });
  const [branchName, setBranchName] = useState('ratify branch auth');
  const [branchName2, setBranchName2] = useState('ratify branch audit');
  const [mainLength, setMainLength] = useState(1);
  const [branchLength, setBranchLength] = useState(1);
  const [branchLength2, setBranchLength2] = useState(1);
  const [mainDashOffset, setMainDashOffset] = useState(0);
  const [branchDashOffset, setBranchDashOffset] = useState(0);
  const [branchDashOffset2, setBranchDashOffset2] = useState(0);
  const [mainPoint, setMainPoint] = useState({ x: 0, y: 0 });
  const [branchPoint, setBranchPoint] = useState({ x: 0, y: 0 });
  const [branchPoint2, setBranchPoint2] = useState({ x: 0, y: 0 });
  const [branchOpacity, setBranchOpacity] = useState(1);
  const [branchOpacity2, setBranchOpacity2] = useState(1);
  const flowSegment = 180;

  const dots = useMemo(() => {
    const points: { x: number; y: number; id: string }[] = [];
    let id = 0;
    for (let y = 50; y <= 750; y += 50) {
      for (let x = 50; x <= 1350; x += 50) {
        points.push({ x, y, id: `dot-${id++}` });
      }
    }
    return points;
  }, []);

  useEffect(() => {
    const names = [
      'ratify branch auth',
      'ratify branch ui',
      'ratify branch approvals',
      'ratify branch fixes',
      'ratify branch audit',
    ];

    const GRID_START = 40;
    const GRID_STEP = 45;
    const snapToGrid = (val: number) => Math.round((val - GRID_START) / GRID_STEP) * GRID_STEP + GRID_START;

    const clampLabelY = (y: number) => {
      // Avoid card area (approx 170-620)
      if (y > 200 && y < 620) return y < 400 ? 165 : 655;
      return y;
    };

    const createBranch = (mainY: number) => {
      // Create smooth, organic branch with Bezier curves
      const startX = 150 + Math.random() * 600;
      const length = 400 + Math.random() * 500;
      const endX = Math.min(1250, startX + length);
      
      // Determine direction (up/down) and height
      const dir = Math.random() > 0.5 ? -1 : 1;
      const branchHeight = 80 + Math.random() * 100;
      const branchY = mainY + dir * branchHeight;
      
      // Clamp branchY to screen
      const clampedBranchY = Math.max(100, Math.min(700, branchY));
      
      // Create smooth Bezier curve path
      const cx1 = startX + 100;
      const cy1 = mainY + dir * 20;
      const cx2 = startX + 150;
      const cy2 = clampedBranchY;
      
      const midX = (startX + endX) / 2;
      
      const cx3 = endX - 150;
      const cy3 = clampedBranchY;
      const cx4 = endX - 100;
      const cy4 = mainY + dir * 20;
      
      const path = `M ${startX},${mainY} ` +
                   `C ${cx1},${cy1} ${cx2},${cy2} ${startX + 180},${clampedBranchY} ` +
                   `L ${endX - 180},${clampedBranchY} ` +
                   `C ${cx3},${cy3} ${cx4},${cy4} ${endX},${mainY}`;

      const labelY = clampedBranchY + (dir === -1 ? -50 : 35);

      return {
        path,
        labelPos: {
          x: Math.max(60, startX + 30),
          y: clampLabelY(labelY),
          mergeX: Math.min(1300, endX + 10),
          mergeY: clampLabelY(mainY + (dir === -1 ? 15 : -35)), // Offset slightly for merge label
        },
      };
    };

    const updateBranch1 = () => {
      const bases = [265, 400, 535];
      const base = bases[Math.floor(Math.random() * bases.length)];
      setBranchOpacity(0);
      setTimeout(() => {
        const branch = createBranch(base);
        setBranchPathD(branch.path);
        setBranchLabelPos(branch.labelPos);
        setBranchName(names[Math.floor(Math.random() * names.length)]);
        setBranchOpacity(1);
      }, 1000);
    };

    const updateBranch2 = () => {
      const bases = [265, 400, 535];
      const base = bases[Math.floor(Math.random() * bases.length)];
      setBranchOpacity2(0);
      setTimeout(() => {
        const branch = createBranch(base);
        setBranchPathD2(branch.path);
        setBranchLabelPos2(branch.labelPos);
        setBranchName2(names[Math.floor(Math.random() * names.length)]);
        setBranchOpacity2(1);
      }, 1000);
    };

    // Initial setup
    updateBranch1();
    setTimeout(updateBranch2, 5000); // Stagger start

    // Cycles
    const i1 = setInterval(updateBranch1, 10000);
    const i2 = setTimeout(() => {
        setInterval(updateBranch2, 10000);
    }, 5000);

    return () => {
      clearInterval(i1);
      clearTimeout(i2);
    };
  }, []);

  // Animation Loop
  useEffect(() => {
    // Smooth Continuous Flow Animation using requestAnimationFrame
    let animationFrameId: number;
    
    // We want a "beam" or "packet" to travel along the lines endlessly.
    // User requested "Continuous line movement" and "long dash line".
    // We'll use a large dash array for a long beam.
    
    let lastTime = performance.now();
    let mainOffset = 0;
    let branchOffset = 0;
    
    // Speed: pixels per second
    const speed = 50; 

    const tick = (time: number) => {
      const dt = time - lastTime;
      lastTime = time;

      // Update offsets
      const dist = (speed * dt) / 1000;
      mainOffset = (mainOffset - dist) % 2400; 
      branchOffset = (branchOffset - dist) % 2400;
      
      setMainDashOffset(mainOffset);
      setBranchDashOffset(branchOffset);
      setBranchDashOffset2(branchOffset * 0.9 + 200); // Offset slightly

      // Update Points for scanning effect
      // Calculate 't' based on time for smooth independent scanning
      
      if (branch1PathRef.current) {
        const l = branch1PathRef.current.getTotalLength();
        if (l > 0) {
          const cycle = 4000; // 4s round trip
          const t = (time % cycle) / cycle;
          const pt = branch1PathRef.current.getPointAtLength(t * l);
          setBranchPoint({ x: pt.x, y: pt.y });
        }
      }
      
      if (branch2PathRef.current) {
        const l = branch2PathRef.current.getTotalLength();
        if (l > 0) {
          const cycle = 5500; 
          const t = (time % cycle) / cycle;
          const pt = branch2PathRef.current.getPointAtLength(t * l);
          setBranchPoint2({ x: pt.x, y: pt.y });
        }
      }
      
      if (mainPathRef.current) {
        const cycle = 6000;
        const t = (time % cycle) / cycle;
        setMainPoint({ x: 40 + t * 1300, y: 265 });
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameId);
  }, [branchPathD, branchPathD2]);

  useEffect(() => {
    const normalized = username.trim().toLowerCase();
    const shouldShow = normalized.includes('daddy');
    setShowDeveloperOption(shouldShow);
    if (!shouldShow) {
      setShowDeveloperInfo(false);
    }
  }, [username]);


  const handleLogin = async () => {
    if (!username.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
      
      const data = await response.json();
      
      if (data.success && data.data?.user) {
        // Store user data in localStorage
        localStorage.setItem('ratify_user', JSON.stringify(data.data.user));
        
        // Navigate to appropriate dashboard
        if (data.data.user.level === 1) {
          router.push('/developer');
        } else if (data.data.user.level === 2) {
          router.push('/manager');
        } else if (data.data.user.level === 3) {
          router.push('/senior-manager');
        }
      } else {
        setError(data.error || 'Login failed. User not found.');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    if (!username.trim() || !fullName.trim() || !selectedRole) {
      setError('Please fill all fields and select a role');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, full_name: fullName, role: selectedRole }),
      });
      
      const data = await response.json();
      
      if (data.success && data.data?.user) {
        // Store user data and redirect
        localStorage.setItem('ratify_user', JSON.stringify(data.data.user));
        
        if (data.data.user.level === 1) {
          router.push('/developer');
        } else if (data.data.user.level === 2) {
          router.push('/manager');
        }
      } else {
        setError(data.error || 'Signup failed.');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 relative overflow-hidden">
      {/* Git Branch Flow Animation Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1400 800" preserveAspectRatio="xMidYMid slice">
          {/* Background dot grid */}
          <g opacity="0.5">
            {dots.map((dot) => {
              // Ensure we check for existence before accessing properties
              const mp = mainPoint || { x: 0, y: 0 };
              const bp = branchPoint || { x: 0, y: 0 };
              const bp2 = branchPoint2 || { x: 0, y: 0 };

              const dxMain = dot.x - mp.x;
              const dyMain = dot.y - mp.y;
              const dxBranch = dot.x - bp.x;
              const dyBranch = dot.y - bp.y;
              const dxBranch2 = dot.x - bp2.x;
              const dyBranch2 = dot.y - bp2.y;
              
              const mainDist2 = dxMain * dxMain + dyMain * dyMain;
              const branchDist2 = dxBranch * dxBranch + dyBranch * dyBranch;
              const branchDist22 = dxBranch2 * dxBranch2 + dyBranch2 * dyBranch2;
              const minDist = Math.sqrt(Math.min(mainDist2, branchDist2, branchDist22));
              const isActive = minDist < 70;
              const activeIntensity = isActive ? Math.max(0, 1 - minDist / 70) : 0;

              return (
                <circle
                  key={dot.id}
                  cx={dot.x}
                  cy={dot.y}
                  r={isActive ? 3 + activeIntensity * 3 : 1.5}
                  fill={isActive ? '#60a5fa' : '#cbd5e1'}
                  opacity={isActive ? 0.4 + activeIntensity * 0.4 : 0.25}
                  className="transition-all duration-500 ease-out"
                />
              );
            })}
          </g>

          {/* Hidden measurement paths */}
          <path ref={mainPathRef} d={mainPaths[1]} stroke="none" fill="none" />
          <path ref={branch1PathRef} d={branchPathD} stroke="none" fill="none" />
          <path ref={branch2PathRef} d={branchPathD2} stroke="none" fill="none" />

          {/* Flowing segments */}
          {mainPaths.map((path, i) => (
            <g key={i}>
              {/* Dim Base Track */}
              <path
                d={path}
                stroke="#e0e7ff"
                strokeWidth="2.5"
                strokeOpacity="0.3"
                fill="none"
                strokeLinejoin="round" 
              />
              {/* Flowing Beam with glow */}
              <path
                d={path}
                stroke="url(#mainGradient)"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="500 800" 
                strokeDashoffset={mainDashOffset}
                opacity="0.7"
                filter="url(#glow)"
              />
            </g>
          ))}
          {/* SVG Filters and Gradients */}
          <defs>
            <linearGradient id="mainGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#818cf8" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#6366f1" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="branchGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.5" />
              <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.5" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Active Branch Tracks & Beams */}
          <g style={{ opacity: branchOpacity, transition: 'opacity 1.2s ease-in-out' }}>
            <path d={branchPathD} stroke="#e0e7ff" strokeWidth="2.5" strokeOpacity="0.3" fill="none" strokeLinejoin="round" />
            <path
              d={branchPathD}
              stroke="url(#branchGradient)"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="500 800"
              strokeDashoffset={branchDashOffset}
              opacity="0.85"
              filter="url(#glow)"
            />
          </g>
          
          <g style={{ opacity: branchOpacity2, transition: 'opacity 1.2s ease-in-out' }}>
            <path d={branchPathD2} stroke="#e0e7ff" strokeWidth="2.5" strokeOpacity="0.3" fill="none" strokeLinejoin="round" />
            <path
              d={branchPathD2}
              stroke="url(#branchGradient)"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="500 800"
              strokeDashoffset={branchDashOffset2}
              opacity="0.85"
              filter="url(#glow)"
            />
          </g>
        </svg>
      </div>

      {/* Labels above background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute" style={{ left: '4%', top: '12%' }}>
          <div className="px-3 py-1.5 bg-white/80 backdrop-blur-sm text-indigo-600 rounded-lg text-xs font-semibold shadow-sm border border-indigo-200">
            ratify main
          </div>
        </div>

        <div className="absolute transition-opacity duration-1000" style={{ left: `${branchLabelPos.x}px`, top: `${branchLabelPos.y}px`, opacity: branchOpacity }}>
          <div className="px-2.5 py-1 bg-white/80 backdrop-blur-sm text-blue-600 rounded-md text-xs font-medium shadow-sm border border-blue-200">
            {branchName}
          </div>
        </div>

        <div className="absolute transition-opacity duration-1000" style={{ left: `${branchLabelPos2.x}px`, top: `${branchLabelPos2.y}px`, opacity: branchOpacity2 }}>
          <div className="px-2.5 py-1 bg-white/80 backdrop-blur-sm text-blue-600 rounded-md text-xs font-medium shadow-sm border border-blue-200">
            {branchName2}
          </div>
        </div>

        <div className="absolute transition-opacity duration-1000" style={{ left: `${branchLabelPos.mergeX}px`, top: `${branchLabelPos.mergeY}px`, opacity: branchOpacity }}>
          <div className="px-2.5 py-1 bg-white/80 backdrop-blur-sm text-indigo-700 rounded-md text-xs font-semibold shadow-sm border border-indigo-200">
            ratify merge
          </div>
        </div>

        <div className="absolute transition-opacity duration-1000" style={{ left: `${branchLabelPos2.mergeX}px`, top: `${branchLabelPos2.mergeY}px`, opacity: branchOpacity2 }}>
          <div className="px-2.5 py-1 bg-white/80 backdrop-blur-sm text-indigo-700 rounded-md text-xs font-semibold shadow-sm border border-indigo-200">
            ratify merge
          </div>
        </div>
      </div>

      {/* Header with Logo */}
      <header className="relative z-10 border-b-2 border-black bg-white/80 backdrop-blur-sm">
        <div className="px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <h1 className="text-xl lg:text-2xl font-bold">Ratify</h1>
              <span className="text-xs lg:text-sm font-medium text-neutral-600">Code Change Management</span>
            </div>
            <div className="flex items-center gap-3">
              {showDeveloperOption && (
                <button
                  type="button"
                  onClick={() => setShowDeveloperInfo((prev) => !prev)}
                  className="developer-easter-egg px-4 py-2 rounded-lg text-xs lg:text-sm font-semibold tracking-wide uppercase"
                >
                  developer
                </button>
              )}
            </div>
          </div>
        </div>
        {showDeveloperInfo && (
          <div className="absolute right-6 top-full mt-4 w-[320px] lg:w-[360px] z-20">
            <div className="developer-panel rounded-xl p-4 lg:p-5 text-sm text-neutral-800">
              <div className="text-lg font-semibold mb-1">Aryan</div>
              <div className="text-xs uppercase tracking-widest text-neutral-500 mb-3">Project Builder</div>
              <div className="space-y-2 text-sm">
                <p>
                  Built Ratify as a database-first approval gateway for code changes.
                </p>
                <p>
                  Tech: Next.js, TypeScript, Tailwind CSS, MySQL, and a custom CLI.
                </p>
                <p>
                  Significance: enforces accountability and approval gates before merges.
                </p>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-73px)] p-4">
      <Card className="w-full max-w-md border-2 border-neutral-900 shadow-2xl bg-white/95 backdrop-blur-md animate-in fade-in duration-700 slide-in-from-bottom-4">
        <CardHeader className="space-y-4 pb-6">
          <div>
            <CardTitle className="text-2xl font-bold tracking-tight">
              {isSignupMode ? 'Create Account' : 'Welcome Back'}
            </CardTitle>
            <CardDescription className="text-base mt-2 text-neutral-600">
              {isSignupMode ? 'Join Ratify to manage code changes' : 'Sign in to access your workspace'}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {!isSignupMode ? (
            // Login Mode
            <>
              <div className="space-y-2">
                <label htmlFor="username" className="text-sm font-medium block">
                  Username
                </label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  className="border-2 border-neutral-300 focus:border-black"
                />
              </div>

              {error && (
                <div className="p-3 border-2 border-red-200 bg-red-50 rounded-md text-sm text-red-800">
                  {error}
                </div>
              )}

              <Button
                onClick={handleLogin}
                disabled={!username.trim() || loading}
                className="w-full h-11 text-base font-semibold border-2 border-black bg-black text-white hover:bg-white hover:text-black disabled:opacity-50 disabled:hover:bg-black disabled:hover:text-white transition-all duration-200"
              >
                {loading ? 'Logging in...' : 'Login'}
              </Button>

              <div className="text-center text-sm text-neutral-600 pt-2">
                Don't have an account?{' '}
                <button
                  onClick={() => {
                    setIsSignupMode(true);
                    setError(null);
                    setUsername('');
                    setFullName('');
                    setSelectedRole(null);
                  }}
                  className="text-black font-semibold hover:underline"
                >
                  Sign up
                </button>
              </div>
            </>
          ) : (
            // Signup Mode
            <>
              <div className="space-y-2">
                <label htmlFor="username" className="text-sm font-medium block">
                  Username
                </label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Choose a username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="border-2 border-neutral-300 focus:border-black"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="fullname" className="text-sm font-medium block">
                  Full Name
                </label>
                <Input
                  id="fullname"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="border-2 border-neutral-300 focus:border-black"
                />
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium block">Select Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setSelectedRole('Developer')}
                    className={`p-4 border-2 rounded-md transition-all text-left ${
                      selectedRole === 'Developer'
                        ? 'border-black bg-black text-white'
                        : 'border-neutral-300 bg-white hover:border-black'
                    }`}
                  >
                    <div className="font-semibold text-sm">Developer</div>
                    <div className="text-xs mt-1 opacity-80">Submit changes</div>
                  </button>
                  <button
                    onClick={() => setSelectedRole('Manager')}
                    className={`p-4 border-2 rounded-md transition-all text-left ${
                      selectedRole === 'Manager'
                        ? 'border-black bg-black text-white'
                        : 'border-neutral-300 bg-white hover:border-black'
                    }`}
                  >
                    <div className="font-semibold text-sm">Manager</div>
                    <div className="text-xs mt-1 opacity-80">Review & approve</div>
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 border-2 border-red-200 bg-red-50 rounded-md text-sm text-red-800">
                  {error}
                </div>
              )}

              <Button
                onClick={handleSignup}
                disabled={!username.trim() || !fullName.trim() || !selectedRole || loading}
                className="w-full h-11 text-base font-semibold border-2 border-black bg-black text-white hover:bg-white hover:text-black disabled:opacity-50 disabled:hover:bg-black disabled:hover:text-white transition-all duration-200"
              >
                {loading ? 'Creating account...' : 'Sign Up'}
              </Button>

              <div className="text-center text-sm text-neutral-600 pt-2">
                Already have an account?{' '}
                <button
                  onClick={() => {
                    setIsSignupMode(false);
                    setError(null);
                    setUsername('');
                    setFullName('');
                    setSelectedRole(null);
                  }}
                  className="text-black font-semibold hover:underline"
                >
                  Login
                </button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
      </div>
    </div>
  );
}

