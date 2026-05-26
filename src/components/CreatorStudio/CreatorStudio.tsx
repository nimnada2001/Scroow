import React, { useState, useRef } from 'react';
import { useAudioEngine } from '../../context/AudioEngineContext';
import { useSocial } from '../../context/SocialContext';
import { 
  UploadCloud, 
  FileAudio, 
  Image as ImageIcon, 
  Music, 
  CheckCircle2, 
  Clock, 
  Play, 
  Pause,
  AlertTriangle
} from 'lucide-react';

export const CreatorStudio: React.FC = () => {
  const { tracks, uploadTrack, playTrack, currentTrack, isPlaying, togglePlay, approveTrack } = useAudioEngine();
  const { currentUser } = useSocial();

  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState(currentUser.name === 'You (Alex)' ? 'Alex' : 'DJ Neon');
  const [genre, setGenre] = useState('Synthwave');
  const [lyrics, setLyrics] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  
  const [audioError, setAudioError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  // Filter tracks uploaded by the current creator
  const creatorTracks = tracks.filter(t => t.uploadedBy === currentUser.id);

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('audio/')) {
        setAudioError('Please select a valid audio file (MP3, WAV, etc.)');
        setAudioFile(null);
      } else {
        setAudioError('');
        setAudioFile(file);
      }
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCoverFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile) {
      setAudioError('Audio file is required to upload a song!');
      return;
    }

    setIsUploading(true);

    // Simulate uploading network latency
    setTimeout(() => {
      // Create Object URLs for the files
      const audioUrl = URL.createObjectURL(audioFile);
      const coverUrl = coverFile 
        ? URL.createObjectURL(coverFile) 
        : 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&q=80'; // fallback cover

      const uploadedTrack = uploadTrack({
        title: title || audioFile.name.replace(/\.[^/.]+$/, ""), // Fallback to filename
        artist: artist || 'Unknown Artist',
        album: 'Single',
        genre,
        duration: 240, // standard mock duration in seconds (dynamic metadata calculation can be added later)
        url: audioUrl,
        coverUrl,
        lyrics: lyrics || `[00:00] Listening to "${title || audioFile.name}"\n[00:10] (Uploaded by ${currentUser.name})\n[01:00] Playback of raw local audio file...`,
        uploadedBy: currentUser.id
      });

      setIsUploading(false);
      setUploadSuccess(true);
      
      // Clear form
      setTitle('');
      setLyrics('');
      setAudioFile(null);
      setCoverFile(null);

      // Auto clear success notice
      setTimeout(() => setUploadSuccess(false), 5000);
    }, 2000);
  };

  const handlePlayUploadedTrack = (track: any) => {
    playTrack(track);
  };

  return (
    <div className="flex-1 flex flex-col gap-6 p-6 overflow-y-auto max-w-5xl mx-auto w-full relative z-10 h-full">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white font-display flex items-center gap-3">
          <UploadCloud className="w-8 h-8 text-indigo-400" />
          Creator Studio
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Upload your original music directly to the Scroow global catalog. Play back lossless files instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload Form (Left Side) */}
        <div className="lg:col-span-7 glass-panel p-6 flex flex-col gap-5 border border-white/5 bg-slate-900/25">
          <h3 className="text-lg font-bold text-slate-200">
            Publish a New Track
          </h3>

          <form onSubmit={handleUploadSubmit} className="flex flex-col gap-4">
            {/* Audio Dropzone / Input */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Audio File *
              </label>
              <div 
                onClick={() => audioInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all hover:bg-white/5 ${
                  audioFile ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-slate-700 hover:border-indigo-500/50'
                }`}
              >
                <input 
                  type="file" 
                  ref={audioInputRef}
                  onChange={handleAudioChange}
                  accept="audio/*" 
                  className="hidden" 
                />
                
                {audioFile ? (
                  <>
                    <FileAudio className="w-10 h-10 text-emerald-400" />
                    <span className="text-sm font-semibold text-slate-200 text-center truncate max-w-xs">
                      {audioFile.name}
                    </span>
                    <span className="text-xs text-slate-500">
                      {(audioFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to upload
                    </span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-10 h-10 text-slate-500 group-hover:text-indigo-400" />
                    <span className="text-sm font-medium text-slate-300">
                      Click to browse audio file
                    </span>
                    <span className="text-xs text-slate-500">
                      Supports MP3, WAV, M4A, FLAC
                    </span>
                  </>
                )}
              </div>
              {audioError && (
                <span className="text-xs text-red-400 flex items-center gap-1.5 mt-1 font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {audioError}
                </span>
              )}
            </div>

            {/* Song Title & Artist */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Track Title
                </label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Neon Horizon" 
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Artist Name
                </label>
                <input 
                  type="text" 
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  placeholder="e.g. CyberPulse" 
                  required
                />
              </div>
            </div>

            {/* Genre & Cover Art */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Genre
                </label>
                <select 
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg p-2"
                >
                  <option value="Synthwave">Synthwave</option>
                  <option value="Lofi">Lofi</option>
                  <option value="Ambient">Ambient</option>
                  <option value="Electronic">Electronic</option>
                  <option value="Acoustic">Acoustic</option>
                  <option value="Synthpop">Synthpop</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Cover Art (Optional)
                </label>
                <div 
                  onClick={() => coverInputRef.current?.click()}
                  className={`border border-slate-700 rounded-lg p-2 flex items-center gap-2 cursor-pointer hover:bg-white/5 transition-all text-sm text-slate-300 ${
                    coverFile ? 'border-emerald-500/40 bg-emerald-500/5' : ''
                  }`}
                >
                  <input 
                    type="file" 
                    ref={coverInputRef}
                    onChange={handleCoverChange}
                    accept="image/*" 
                    className="hidden" 
                  />
                  <ImageIcon className="w-5 h-5 text-slate-400" />
                  <span className="truncate max-w-[140px]">
                    {coverFile ? coverFile.name : 'Select cover image'}
                  </span>
                </div>
              </div>
            </div>

            {/* Lyrics Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Lyrics (Optional - Timestamps format: [MM:SS] Text)
              </label>
              <textarea 
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                placeholder="[00:10] Floating through space...&#10;[00:25] The bass hits and I'm home..."
                rows={4}
                className="resize-none"
              />
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={isUploading}
              className="btn-primary w-full mt-2 font-bold py-3 flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Uploading Track...
                </>
              ) : (
                <>
                  <UploadCloud className="w-5 h-5" />
                  Publish Song
                </>
              )}
            </button>
          </form>

          {uploadSuccess && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-3 text-emerald-300 text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <strong className="block font-bold">Upload Successful!</strong>
                Your track has been uploaded and queued. It is pending Admin Approval for the global catalog, but you can playtest it immediately from the list on the right.
              </div>
            </div>
          )}
        </div>

        {/* Your Uploads List (Right Side) */}
        <div className="lg:col-span-5 glass-panel p-6 flex flex-col gap-4 border border-white/5 bg-slate-900/25">
          <div>
            <h3 className="text-lg font-bold text-slate-200">
              Your Studio Catalog
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage your releases and verify playback quality.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 max-h-[460px] overflow-y-auto pr-1">
            {creatorTracks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500 text-center gap-3">
                <Music className="w-12 h-12 text-slate-700" />
                <span className="text-sm font-semibold">
                  No tracks uploaded yet
                </span>
                <span className="text-xs text-slate-600 max-w-[200px]">
                  Fill out the form on the left to upload your first audio file.
                </span>
              </div>
            ) : (
              creatorTracks.map(track => {
                const isCurrent = currentTrack?.id === track.id;
                
                return (
                  <div 
                    key={track.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 group/item transition-all ${
                      isCurrent 
                        ? 'bg-indigo-600/15 border-indigo-500/40' 
                        : 'bg-white/5 border-white/5 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg relative overflow-hidden shrink-0 border border-white/10">
                        <img 
                          src={track.coverUrl} 
                          alt={track.title} 
                          className="w-full h-full object-cover"
                        />
                        {/* Hover Play Button Overlay */}
                        <button
                          onClick={() => handlePlayUploadedTrack(track)}
                          className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-opacity"
                        >
                          {isCurrent && isPlaying ? (
                            <Pause className="w-5 h-5 text-white" />
                          ) : (
                            <Play className="w-5 h-5 text-white" />
                          )}
                        </button>
                      </div>

                      <div className="min-w-0 flex flex-col">
                        <span className="text-sm font-bold text-slate-200 truncate">
                          {track.title}
                        </span>
                        <span className="text-xs text-slate-400 truncate">
                          {track.artist} • {track.genre}
                        </span>
                        
                        {/* Status badge */}
                        <div className="flex items-center gap-1 mt-1">
                          {track.isApproved ? (
                            <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-0.5 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                              <CheckCircle2 className="w-3 h-3" />
                              Approved (Live)
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-amber-400 flex items-center gap-0.5 bg-amber-500/10 px-1.5 py-0.5 rounded-md">
                              <Clock className="w-3 h-3" />
                              Pending Approval
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Short cut: Auto-approve for testing */}
                      {!track.isApproved && (
                        <button
                          onClick={() => approveTrack(track.id)}
                          className="text-[10px] font-bold text-indigo-400 hover:text-white bg-indigo-500/10 hover:bg-indigo-600 px-2 py-1 rounded transition-colors"
                          title="Simulate Admin Approval for instant global play"
                        >
                          Approve (Self)
                        </button>
                      )}
                      
                      <button
                        onClick={() => handlePlayUploadedTrack(track)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          isCurrent && isPlaying
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {isCurrent && isPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4 translate-x-0.5" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
