import React, { useState, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { Pencil, Volume2 } from "lucide-react";
import { MapCanvas } from "../components/viewer/MapCanvas";
import { PlaybackControls } from "../components/viewer/PlaybackControls";
import { PlayerPanel } from "../components/viewer/PlayerPanel";
import { KillFeed, type Kill } from "../components/viewer/KillFeed";
import { RoundTimeline } from "../components/viewer/RoundTimeline";
import { BombIndicator } from "../components/viewer/BombIndicator";
import { UtilityOverlay } from "../components/viewer/UtilityOverlay";
import {
  PlayerTrails,
  usePlayerHistory,
} from "../components/viewer/PlayerTrails";
import { EconomyBar } from "../components/viewer/EconomyBar";
import { EventLog, type GameEvent } from "../components/viewer/EventLog";
import {
  LayerControls,
  DEFAULT_LAYERS,
  type LayerVisibility,
} from "../components/viewer/LayerControls";
import { RoundTimer } from "../components/viewer/RoundTimer";
import { PlayerDetailPanel } from "../components/viewer/PlayerDetailPanel";
import {
  HeatmapCanvas,
  type HeatmapType,
} from "../components/viewer/HeatmapCanvas";
import { HeatmapControls } from "../components/viewer/HeatmapControls";
import {
  CameraModeSelector,
  type CameraMode,
} from "../components/viewer/CameraModeSelector";
import { PictureInPicture } from "../components/viewer/PictureInPicture";
import { ExportControls } from "../components/viewer/ExportControls";
import { DrawingCanvas } from "../components/viewer/DrawingCanvas";
import { MeasureTool } from "../components/viewer/MeasureTool";
import { AngleTool } from "../components/viewer/AngleTool";
import { SightlinesTool } from "../components/viewer/SightlinesTool";
import { Bookmarks, type BookmarkItem } from "../components/viewer/Bookmarks";
import { BulletTracers, type Shot } from "../components/viewer/BulletTracers";
import { SoundRadius } from "../components/viewer/SoundRadius";
import { GridOverlay } from "../components/viewer/GridOverlay";
import { ShareableLinks } from "../components/viewer/ShareableLinks";
import { useReplaySocket } from "../api/useReplaySocket";
import type { Player, Round } from "../types/viewer";
import type { BombState, GrenadeEvent } from "../types/events";
import type { HeatmapPoint } from "../utils/heatmapGenerator";

// Initial empty state
const EMPTY_ROUNDS: Round[] = [];

export const MatchViewer: React.FC = () => {
  // Refs
  const mapRef = useRef<HTMLDivElement>(null);

  // Core playback state
  const [currentTick, setCurrentTick] = useState(0);
  const [totalTicks] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  // Data state (from backend)
  const [players, setPlayers] = useState<Player[]>([]);
  const [kills] = useState<Kill[]>([]);
  const [rounds] = useState<Round[]>(EMPTY_ROUNDS);
  const [mapName] = useState("de_dust2");
  const [focusedPlayerId, setFocusedPlayerId] = useState<string | null>(null);

  // Phase 2 component state
  const [layers, setLayers] = useState<LayerVisibility>(DEFAULT_LAYERS);
  const [showEventLog, setShowEventLog] = useState(false);
  const [events] = useState<GameEvent[]>([]);
  const [grenades] = useState<GrenadeEvent[]>([]);
  const [bombState] = useState<BombState>({
    isPlanted: false,
    plantTick: null,
    position: null,
    site: null,
    defuserSteamId: null,
    defuseStartTick: null,
    hasKit: false,
  });

  // Phase 3: Heatmap state
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [heatmapType, setHeatmapType] = useState<HeatmapType>("kills");
  const [heatmapSide, setHeatmapSide] = useState<"all" | "ct" | "t">("all");
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.6);
  const [heatmapPoints] = useState<HeatmapPoint[]>([]);

  // Phase 3: Camera mode state
  const [cameraMode, setCameraMode] = useState<CameraMode>("free");
  const [followPlayerId, setFollowPlayerId] = useState<string | null>(null);
  const [pipPlayerId, setPipPlayerId] = useState<string | null>(null);
  const [showPip, setShowPip] = useState(false);

  // Handle camera mode change
  const handleCameraModeChange = (mode: CameraMode) => {
    setCameraMode(mode);
    if (mode === "pip") {
      setShowPip(true);
    } else {
      setShowPip(false);
    }
  };

  // Phase 4: Analysis tools state
  const [drawingEnabled, setDrawingEnabled] = useState(false);
  const [measureEnabled, setMeasureEnabled] = useState(false);
  const [angleEnabled, setAngleEnabled] = useState(false);
  const [sightlinesEnabled, setSightlinesEnabled] = useState(false);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [shots, _setShots] = useState<Shot[]>([]); // Will be populated from WebSocket
  const [soundRadiusEnabled, setSoundRadiusEnabled] = useState(false);
  const [gridEnabled, setGridEnabled] = useState(false);

  // Bookmark handlers
  const handleAddBookmark = (bm: Omit<BookmarkItem, "id" | "createdAt">) => {
    setBookmarks([
      ...bookmarks,
      { ...bm, id: Date.now().toString(), createdAt: Date.now() },
    ]);
  };

  const handleRemoveBookmark = (id: string) => {
    setBookmarks(bookmarks.filter((b) => b.id !== id));
  };

  // Player trail history
  const { playerHistory, addPositions } = usePlayerHistory();

  // WebSocket connection
  const { matchId = "" } = useParams<{ matchId: string }>();
  const { isConnected, play, pause, seek, setSpeed } = useReplaySocket({
    matchId,
    onTick: (tick) => {
      setCurrentTick(tick.tick);
      setPlayers(tick.players);
      addPositions(tick.players, tick.tick);
    },
    onConnect: () => console.log("WebSocket connected"),
    onDisconnect: () => console.log("WebSocket disconnected"),
  });

  // Calculate current round
  const currentRound =
    rounds.find((r) => currentTick >= r.startTick && currentTick < r.endTick)
      ?.number || 1;

  // Calculate scores
  const ctScore = rounds.filter(
    (r) => r.endTick <= currentTick && r.winner === "CT"
  ).length;
  const tScore = rounds.filter(
    (r) => r.endTick <= currentTick && r.winner === "T"
  ).length;

  // Handlers
  const handlePlayPause = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (tick: number) => {
    setCurrentTick(tick);
    seek(tick);
  };

  const handleRoundSelect = (roundNumber: number) => {
    const round = rounds.find((r) => r.number === roundNumber);
    if (round) handleSeek(round.startTick);
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    setSpeed(speed);
  };

  const handleLayerToggle = (layer: keyof LayerVisibility) => {
    setLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  const handleResetView = () => {
    setLayers(DEFAULT_LAYERS);
  };

  // World to screen coordinate transformation
  const worldToScreen = useCallback((x: number, y: number) => {
    const scale = 0.3;
    return { x: (x + 2500) * scale, y: (3000 - y) * scale };
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b border-gray-800 flex items-center justify-between px-4 bg-gray-900">
        <div className="flex items-center gap-4">
          <h1 className="font-bold text-lg">
            Fragger <span className="text-blue-500">Viewer</span>
          </h1>
          <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded">
            {mapName}
          </span>
          {!isConnected && (
            <span className="text-xs text-yellow-500 bg-yellow-900/30 px-2 py-1 rounded">
              Connecting...
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowEventLog(!showEventLog)}
            className={`text-xs px-2 py-1 rounded transition-colors ${
              showEventLog ? "bg-blue-600" : "bg-gray-700 hover:bg-gray-600"
            }`}
          >
            Events
          </button>
          <div className="flex items-center gap-2 text-2xl font-bold">
            <span className="text-blue-400">{ctScore}</span>
            <span className="text-gray-500">:</span>
            <span className="text-orange-400">{tScore}</span>
          </div>
        </div>
      </header>

      {/* Round Timeline */}
      <RoundTimeline
        rounds={rounds}
        currentRound={currentRound}
        currentTick={currentTick}
        onRoundSelect={handleRoundSelect}
      />

      {/* Economy Bar */}
      <EconomyBar players={players} ctScore={ctScore} tScore={tScore} />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - CT Team */}
        <div className="w-72 border-r border-gray-800 p-2 overflow-y-auto hidden lg:block">
          <PlayerPanel
            players={players}
            team="CT"
            teamScore={ctScore}
            focusedPlayerId={focusedPlayerId}
            onPlayerClick={setFocusedPlayerId}
          />
        </div>

        {/* Map Area */}
        <div ref={mapRef} className="flex-1 relative">
          {/* Layer Controls */}
          <LayerControls
            layers={layers}
            onLayerToggle={handleLayerToggle}
            onResetView={handleResetView}
          />

          {/* Export Controls */}
          <ExportControls
            mapRef={mapRef}
            matchId={matchId}
            currentTick={currentTick}
          />

          {/* Phase 4: Analysis Tools */}
          <MeasureTool
            enabled={measureEnabled}
            onToggle={() => setMeasureEnabled(!measureEnabled)}
            mapScale={1}
          />
          <AngleTool
            enabled={angleEnabled}
            onToggle={() => setAngleEnabled(!angleEnabled)}
          />
          <SightlinesTool
            enabled={sightlinesEnabled}
            onToggle={() => setSightlinesEnabled(!sightlinesEnabled)}
            players={players}
            worldToScreen={worldToScreen}
          />

          {/* Drawing Canvas overlay */}
          <DrawingCanvas width={800} height={600} enabled={drawingEnabled} />

          {/* Drawing toggle button */}
          <button
            onClick={() => setDrawingEnabled(!drawingEnabled)}
            className={`absolute top-4 right-20 z-20 p-2 rounded-lg transition-colors ${
              drawingEnabled
                ? "bg-yellow-600 text-white"
                : "bg-gray-800/80 text-gray-400 hover:bg-gray-700"
            }`}
            title="Drawing Tool"
          >
            <Pencil size={16} />
          </button>

          {/* Sound Radius toggle */}
          <button
            onClick={() => setSoundRadiusEnabled(!soundRadiusEnabled)}
            className={`absolute top-16 right-4 z-20 p-2 rounded-lg transition-colors text-xs ${
              soundRadiusEnabled
                ? "bg-green-600 text-white"
                : "bg-gray-800/80 text-gray-400 hover:bg-gray-700"
            }`}
            title="Sound Radius"
          >
            <Volume2 size={16} />
          </button>

          {/* Grid toggle */}
          <button
            onClick={() => setGridEnabled(!gridEnabled)}
            className={`absolute top-16 right-16 z-20 p-2 rounded-lg transition-colors text-xs ${
              gridEnabled
                ? "bg-gray-600 text-white"
                : "bg-gray-800/80 text-gray-400 hover:bg-gray-700"
            }`}
            title="Grid Overlay"
          >
            #
          </button>

          {/* ShareableLinks */}
          <div className="absolute top-4 right-4 z-20">
            <ShareableLinks
              matchId={matchId}
              currentTick={currentTick}
              round={currentRound}
              focusedPlayerId={focusedPlayerId}
            />
          </div>

          {/* Grid Overlay */}
          <GridOverlay enabled={gridEnabled} mapWidth={800} mapHeight={600} />

          {/* Sound Radius */}
          <SoundRadius
            players={players}
            currentTick={currentTick}
            worldToScreen={worldToScreen}
            enabled={soundRadiusEnabled}
            scale={1}
          />

          {/* Bullet Tracers */}
          {layers.bulletTracers && (
            <BulletTracers
              shots={shots}
              currentTick={currentTick}
              worldToScreen={worldToScreen}
              enabled={true}
            />
          )}

          {/* Round Timer */}
          <RoundTimer
            currentTick={currentTick}
            roundStartTick={
              rounds.find((r) => r.number === currentRound)?.startTick || 0
            }
            bombPlanted={bombState.isPlanted}
            bombPlantTick={bombState.plantTick || 0}
          />

          <MapCanvas
            mapName={mapName}
            players={layers.players ? players : []}
          />

          {/* Heatmap Overlay */}
          <HeatmapCanvas
            mapName={mapName}
            points={heatmapPoints}
            type={heatmapType}
            opacity={heatmapOpacity}
            visible={showHeatmap}
          />

          {/* Heatmap Controls */}
          <HeatmapControls
            visible={showHeatmap}
            onVisibleChange={setShowHeatmap}
            type={heatmapType}
            onTypeChange={setHeatmapType}
            side={heatmapSide}
            onSideChange={setHeatmapSide}
            opacity={heatmapOpacity}
            onOpacityChange={setHeatmapOpacity}
          />

          {/* Player Detail Panel */}
          {focusedPlayerId && (
            <PlayerDetailPanel
              player={
                players.find((p) => p.steamId === focusedPlayerId) || null
              }
              onClose={() => setFocusedPlayerId(null)}
            />
          )}

          {/* Picture-in-Picture */}
          <PictureInPicture
            player={players.find((p) => p.steamId === pipPlayerId) || null}
            mapName={mapName}
            visible={showPip}
            onClose={() => setShowPip(false)}
            onExpand={() => {
              if (pipPlayerId) {
                setFocusedPlayerId(pipPlayerId);
                setShowPip(false);
              }
            }}
            worldToScreen={worldToScreen}
          />

          {/* Conditional overlays */}
          {layers.trails && (
            <PlayerTrails
              playerHistory={playerHistory}
              currentTick={currentTick}
              trailLength={320}
              worldToScreen={worldToScreen}
              players={players}
            />
          )}

          {layers.utility && (
            <UtilityOverlay
              grenades={grenades}
              currentTick={currentTick}
              worldToScreen={worldToScreen}
              scale={1}
            />
          )}

          {layers.bombIndicator && bombState.isPlanted && (
            <BombIndicator
              bombState={bombState}
              currentTick={currentTick}
              worldToScreen={worldToScreen}
            />
          )}

          {layers.killFeed && <KillFeed kills={kills} />}
        </div>

        {/* Event Log Panel */}
        {showEventLog && (
          <div className="w-64 border-l border-gray-700">
            <EventLog
              events={events}
              kills={kills}
              currentTick={currentTick}
              onEventClick={handleSeek}
            />
          </div>
        )}

        {/* Right Panel - T Team */}
        <div className="w-72 border-l border-gray-800 p-2 overflow-y-auto hidden lg:block">
          <PlayerPanel
            players={players}
            team="T"
            teamScore={tScore}
            focusedPlayerId={focusedPlayerId}
            onPlayerClick={setFocusedPlayerId}
          />

          {/* Bookmarks */}
          <div className="mt-2">
            <Bookmarks
              bookmarks={bookmarks}
              currentTick={currentTick}
              totalTicks={totalTicks}
              onAdd={handleAddBookmark}
              onRemove={handleRemoveBookmark}
              onSeek={handleSeek}
            />
          </div>
        </div>
      </div>

      {/* Camera Mode Selector */}
      <CameraModeSelector
        mode={cameraMode}
        onModeChange={handleCameraModeChange}
        followPlayerId={followPlayerId}
        onFollowPlayerChange={setFollowPlayerId}
        players={players}
        onPipPlayerChange={setPipPlayerId}
      />

      {/* Playback Controls */}
      <PlaybackControls
        isPlaying={isPlaying}
        currentTick={currentTick}
        totalTicks={totalTicks}
        playbackSpeed={playbackSpeed}
        onPlayPause={handlePlayPause}
        onSeek={handleSeek}
        onSpeedChange={handleSpeedChange}
      />
    </div>
  );
};
