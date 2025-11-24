#!/usr/bin/env python3
"""
Audio Confidence Analyzer
Analyzes audio features to determine speaker confidence level.
"""

import sys
import json
import numpy as np
import warnings
warnings.filterwarnings('ignore')

try:
    import librosa
    import parselmouth
    from parselmouth.praat import call
except ImportError as e:
    print(json.dumps({
        "error": f"Missing dependency: {str(e)}",
        "install": "pip3 install librosa praat-parselmouth numpy scipy"
    }))
    sys.exit(1)


def analyze_pitch(audio_path):
    """
    Analyze pitch stability and variation.
    Confident speakers have controlled, stable pitch.
    """
    try:
        sound = parselmouth.Sound(audio_path)
        pitch = call(sound, "To Pitch", 0.0, 75, 500)  # 75-500 Hz range
        
        pitch_values = pitch.selected_array['frequency']
        pitch_values = pitch_values[pitch_values != 0]  # Remove unvoiced frames
        
        if len(pitch_values) == 0:
            return 0.5  # Neutral score if no pitch detected
        
        # Calculate pitch statistics
        mean_pitch = np.mean(pitch_values)
        std_pitch = np.std(pitch_values)
        
        # Coefficient of variation (lower = more stable = more confident)
        cv = std_pitch / mean_pitch if mean_pitch > 0 else 1.0
        
        # Normalize: CV < 0.1 is very stable, CV > 0.3 is unstable
        pitch_stability = max(0, min(1, 1 - (cv / 0.3)))
        
        return pitch_stability
        
    except Exception as e:
        print(f"Pitch analysis error: {e}", file=sys.stderr)
        return 0.5


def analyze_energy(audio_path):
    """
    Analyze voice energy and volume consistency.
    Confident speakers maintain consistent energy.
    """
    try:
        y, sr = librosa.load(audio_path, sr=None)
        
        # Calculate RMS energy
        rms = librosa.feature.rms(y=y)[0]
        
        # Energy statistics
        mean_energy = np.mean(rms)
        std_energy = np.std(rms)
        
        # Coefficient of variation
        cv = std_energy / mean_energy if mean_energy > 0 else 1.0
        
        # Normalize: consistent energy = confident
        energy_consistency = max(0, min(1, 1 - (cv / 0.5)))
        
        # Also check if energy is too low (hesitant) or too high (nervous)
        # Normalize mean energy to 0-1 range (typical range: 0.01-0.3)
        energy_level = min(1, mean_energy / 0.15)
        
        # Combine consistency and level
        energy_score = (energy_consistency * 0.7 + energy_level * 0.3)
        
        return energy_score
        
    except Exception as e:
        print(f"Energy analysis error: {e}", file=sys.stderr)
        return 0.5


def analyze_speaking_rate(audio_path, duration_sec):
    """
    Analyze speaking rate consistency.
    Confident speakers maintain steady pace.
    """
    try:
        y, sr = librosa.load(audio_path, sr=None)
        
        # Detect onsets (syllable/word boundaries)
        onset_env = librosa.onset.onset_strength(y=y, sr=sr)
        onsets = librosa.onset.onset_detect(onset_envelope=onset_env, sr=sr)
        
        if len(onsets) < 2:
            return 0.5
        
        # Calculate time between onsets
        onset_times = librosa.frames_to_time(onsets, sr=sr)
        intervals = np.diff(onset_times)
        
        # Rate consistency (lower std = more consistent)
        mean_interval = np.mean(intervals)
        std_interval = np.std(intervals)
        
        cv = std_interval / mean_interval if mean_interval > 0 else 1.0
        
        # Normalize
        rate_consistency = max(0, min(1, 1 - (cv / 0.6)))
        
        return rate_consistency
        
    except Exception as e:
        print(f"Speaking rate analysis error: {e}", file=sys.stderr)
        return 0.5


def analyze_pauses(audio_path):
    """
    Analyze pause patterns.
    Confident speakers have natural pauses, not excessive hesitation.
    """
    try:
        y, sr = librosa.load(audio_path, sr=None)
        
        # Detect silent/quiet regions
        intervals = librosa.effects.split(y, top_db=30)
        
        if len(intervals) < 2:
            return 0.7  # Few pauses is generally good
        
        # Calculate pause durations
        pause_durations = []
        for i in range(len(intervals) - 1):
            pause_start = intervals[i][1]
            pause_end = intervals[i + 1][0]
            pause_duration = (pause_end - pause_start) / sr
            pause_durations.append(pause_duration)
        
        if len(pause_durations) == 0:
            return 0.7
        
        # Analyze pause characteristics
        mean_pause = np.mean(pause_durations)
        long_pauses = sum(1 for p in pause_durations if p > 1.0)  # Pauses > 1 second
        
        # Ideal: short, natural pauses (0.2-0.5s)
        # Too short or too long indicates issues
        if mean_pause < 0.1:
            pause_score = 0.6  # Too rushed
        elif mean_pause > 0.8:
            pause_score = 0.4  # Too hesitant
        else:
            pause_score = 0.9
        
        # Penalize excessive long pauses
        long_pause_penalty = min(0.3, long_pauses * 0.05)
        pause_score = max(0, pause_score - long_pause_penalty)
        
        return pause_score
        
    except Exception as e:
        print(f"Pause analysis error: {e}", file=sys.stderr)
        return 0.5


def calculate_audio_confidence(audio_path, duration_sec):
    """
    Calculate overall audio-based confidence score.
    Combines multiple audio features with weights.
    """
    # Analyze individual features
    pitch_score = analyze_pitch(audio_path)
    energy_score = analyze_energy(audio_path)
    rate_score = analyze_speaking_rate(audio_path, duration_sec)
    pause_score = analyze_pauses(audio_path)
    
    # Weighted combination
    weights = {
        'pitch': 0.30,      # Pitch stability
        'energy': 0.25,     # Energy consistency
        'rate': 0.25,       # Speaking rate consistency
        'pauses': 0.20      # Pause patterns
    }
    
    audio_confidence = (
        weights['pitch'] * pitch_score +
        weights['energy'] * energy_score +
        weights['rate'] * rate_score +
        weights['pauses'] * pause_score
    )
    
    # Convert to 1-10 scale
    audio_confidence_score = round(audio_confidence * 9 + 1, 2)
    
    return {
        'audio_confidence': audio_confidence_score,
        'breakdown': {
            'pitch_stability': round(pitch_score, 3),
            'energy_consistency': round(energy_score, 3),
            'rate_consistency': round(rate_score, 3),
            'pause_quality': round(pause_score, 3)
        },
        'raw_score': round(audio_confidence, 3)
    }


def analyze_articulation(audio_path):
    """
    Analyze articulation quality for clarity.
    Clear speakers have distinct phonemes and good enunciation.
    """
    try:
        y, sr = librosa.load(audio_path, sr=None)
        
        # Spectral contrast (higher = more distinct articulation)
        contrast = librosa.feature.spectral_contrast(y=y, sr=sr)
        mean_contrast = np.mean(contrast)
        
        # Normalize (typical range: 10-40)
        articulation_score = min(1, mean_contrast / 30)
        
        return articulation_score
        
    except Exception as e:
        print(f"Articulation analysis error: {e}", file=sys.stderr)
        return 0.5


def analyze_pronunciation_clarity(audio_path):
    """
    Analyze pronunciation clarity using spectral features.
    """
    try:
        y, sr = librosa.load(audio_path, sr=None)
        
        # Zero crossing rate (indicates clarity of consonants)
        zcr = librosa.feature.zero_crossing_rate(y)[0]
        mean_zcr = np.mean(zcr)
        
        # Spectral centroid (brightness/clarity of sound)
        centroid = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
        mean_centroid = np.mean(centroid)
        
        # Normalize
        zcr_score = min(1, mean_zcr / 0.15)
        centroid_score = min(1, mean_centroid / 3000)
        
        clarity_score = (zcr_score * 0.5 + centroid_score * 0.5)
        
        return clarity_score
        
    except Exception as e:
        print(f"Pronunciation clarity error: {e}", file=sys.stderr)
        return 0.5


def calculate_audio_clarity(audio_path, duration_sec):
    """
    Calculate overall audio-based clarity score.
    """
    # Analyze clarity features
    articulation = analyze_articulation(audio_path)
    pronunciation = analyze_pronunciation_clarity(audio_path)
    rate_consistency = analyze_speaking_rate(audio_path, duration_sec)
    energy = analyze_energy(audio_path)
    
    # Weighted combination for clarity
    weights = {
        'articulation': 0.35,
        'pronunciation': 0.30,
        'rate_consistency': 0.20,
        'energy': 0.15
    }
    
    audio_clarity = (
        weights['articulation'] * articulation +
        weights['pronunciation'] * pronunciation +
        weights['rate_consistency'] * rate_consistency +
        weights['energy'] * energy
    )
    
    # Convert to 1-10 scale
    audio_clarity_score = round(audio_clarity * 9 + 1, 2)
    
    return {
        'audio_clarity': audio_clarity_score,
        'breakdown': {
            'articulation': round(articulation, 3),
            'pronunciation': round(pronunciation, 3),
            'rate_consistency': round(rate_consistency, 3),
            'energy': round(energy, 3)
        },
        'raw_score': round(audio_clarity, 3)
    }


def analyze_pause_structure(audio_path):
    """
    Analyze pause patterns for structure.
    Well-structured answers have strategic pauses between ideas.
    """
    try:
        y, sr = librosa.load(audio_path, sr=None)
        
        # Detect silent/quiet regions
        intervals = librosa.effects.split(y, top_db=30)
        
        if len(intervals) < 2:
            return 0.6  # Few pauses might indicate poor structure
        
        # Calculate pause durations and positions
        pause_durations = []
        pause_positions = []
        
        for i in range(len(intervals) - 1):
            pause_start = intervals[i][1]
            pause_end = intervals[i + 1][0]
            pause_duration = (pause_end - pause_start) / sr
            pause_position = pause_start / len(y)  # Relative position
            
            pause_durations.append(pause_duration)
            pause_positions.append(pause_position)
        
        if len(pause_durations) == 0:
            return 0.5
        
        # Check for strategic pauses (not too many, not too few)
        num_pauses = len(pause_durations)
        duration_sec = len(y) / sr
        pauses_per_minute = (num_pauses / duration_sec) * 60
        
        # Ideal: 3-6 pauses per minute
        if pauses_per_minute < 2:
            structure_score = 0.4  # Too few pauses
        elif pauses_per_minute > 8:
            structure_score = 0.5  # Too many pauses
        else:
            structure_score = 0.85
        
        # Check pause distribution (well-structured has pauses throughout)
        if len(pause_positions) > 2:
            position_variance = np.var(pause_positions)
            # Higher variance = better distribution
            distribution_score = min(1, position_variance * 10)
            structure_score = (structure_score * 0.7 + distribution_score * 0.3)
        
        return structure_score
        
    except Exception as e:
        print(f"Pause structure analysis error: {e}", file=sys.stderr)
        return 0.5


def calculate_audio_structure(audio_path, duration_sec):
    """
    Calculate overall audio-based structure score.
    """
    # Analyze structure features
    pause_structure = analyze_pause_structure(audio_path)
    rate_consistency = analyze_speaking_rate(audio_path, duration_sec)
    energy_consistency = analyze_energy(audio_path)
    
    # Weighted combination for structure
    weights = {
        'pause_structure': 0.50,
        'rate_consistency': 0.30,
        'energy_consistency': 0.20
    }
    
    audio_structure = (
        weights['pause_structure'] * pause_structure +
        weights['rate_consistency'] * rate_consistency +
        weights['energy_consistency'] * energy_consistency
    )
    
    # Convert to 1-10 scale
    audio_structure_score = round(audio_structure * 9 + 1, 2)
    
    return {
        'audio_structure': audio_structure_score,
        'breakdown': {
            'pause_structure': round(pause_structure, 3),
            'rate_consistency': round(rate_consistency, 3),
            'energy_consistency': round(energy_consistency, 3)
        },
        'raw_score': round(audio_structure, 3)
    }


def calculate_all_metrics(audio_path, duration_sec):
    """
    Calculate all audio metrics: confidence, clarity, and structure.
    """
    confidence = calculate_audio_confidence(audio_path, duration_sec)
    clarity = calculate_audio_clarity(audio_path, duration_sec)
    structure = calculate_audio_structure(audio_path, duration_sec)
    
    return {
        'confidence': confidence,
        'clarity': clarity,
        'structure': structure
    }


def main():
    if len(sys.argv) < 3:
        print(json.dumps({
            "error": "Usage: python3 audio_analyzer.py <audio_file> <duration_seconds>"
        }))
        sys.exit(1)
    
    audio_path = sys.argv[1]
    duration_sec = float(sys.argv[2])
    
    try:
        result = calculate_all_metrics(audio_path, duration_sec)
        print(json.dumps(result, indent=2))
    except Exception as e:
        print(json.dumps({
            "error": str(e),
            "confidence": {
                "audio_confidence": 5.0,
                "breakdown": {"pitch_stability": 0.5, "energy_consistency": 0.5, "rate_consistency": 0.5, "pause_quality": 0.5},
                "raw_score": 0.5
            },
            "clarity": {
                "audio_clarity": 5.0,
                "breakdown": {"articulation": 0.5, "pronunciation": 0.5, "rate_consistency": 0.5, "energy": 0.5},
                "raw_score": 0.5
            },
            "structure": {
                "audio_structure": 5.0,
                "breakdown": {"pause_structure": 0.5, "rate_consistency": 0.5, "energy_consistency": 0.5},
                "raw_score": 0.5
            }
        }))
        sys.exit(1)


if __name__ == "__main__":
    main()
