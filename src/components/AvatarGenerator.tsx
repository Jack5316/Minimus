"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Shuffle, Check } from "lucide-react";
import { Label } from "@/components/ui/label";

type AvatarType = 'notionStyle';

interface EmojiStyleAvatar {
  color: string;
  emoji: string;
}

interface AvatarGeneratorProps {
  initialType?: AvatarType;
  initialValue?: string | EmojiStyleAvatar;
  onSave: (type: AvatarType, value: string | EmojiStyleAvatar) => void;
}

// Colors for Emoji avatars
const COLORS = [
  "#FFD4DB", "#FFD180", "#FFE57F", "#CDDC39", "#AED581", 
  "#81C784", "#4DB6AC", "#4DD0E1", "#4FC3F7", "#7986CB", 
  "#9575CD", "#B39DDB", "#F48FB1", "#FF8A65", "#A1887F", 
  "#E0E0E0", "#90A4AE"
];

// Emojis for Emoji avatars
const EMOJI_OPTIONS = [
  // Animals - Mammals
  "🦊", "🐰", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐹", "🐭", "🐱", "🐶", "🦄", "🦒", 
  "🦘", "🦬", "🦌", "🐗", "🦥", "🦦", "🦡", "🦨", "🦝", "🐿️", "🦫", "🦭", "🐘", "🦏", "🦛", "🐪",
  "🐄", "🦙", "🦣", "🐎", "🦓", "🦍", "🦧", "🐒", "🦮", "🐕‍🦺", "🐩", "🐈",

  // Animals - Sea Life
  "🐋", "🐳", "🐬", "🦭", "🐟", "🐠", "🐡", "🦈", "🐙", "🦑", "🦐", "🦞", "🦀", "🐚",

  // Animals - Birds
  "🦅", "🦃", "🦆", "🦢", "🦜", "🦩", "🦚", "🦉", "🐧", "🐤", "🐥", "🦤",

  // Animals - Reptiles & Amphibians
  "🐸", "🐊", "🐢", "🦎", "🐍", "🐉", "🦕", "🦖",

  // Animals - Insects & Arachnids
  "🦋", "🐝", "🐞", "🐌", "🦗", "🪲", "🕷️", "🦂", "🦟", "🪰", "🪱",

  // Fantasy & Mythical
  "🧚", "🧚‍♀️", "🧚‍♂️", "🧛", "🧛‍♀️", "🧛‍♂️", "🧜", "🧜‍♀️", "🧜‍♂️", "🧝", "🧝‍♀️", "🧝‍♂️", "🧞", "🧞‍♀️", 
  "🧞‍♂️", "🧟", "🧟‍♀️", "🧟‍♂️", "👻", "👽", "🤖", "💀", "🎃",

  // Nature & Weather
  "🌞", "🌝", "🌚", "⭐", "🌟", "✨", "💫", "☄️", "🌈", "🌪️", "🌍", "🌎", "🌏", "🪐",
  "🌺", "🌸", "🌼", "🌻", "🌹", "🌷", "🌱", "🌲", "🌳", "🍄",

  // Food & Drinks
  "🍦", "🧁", "🍰", "🎂", "🍪", "🍩", "🍭", "🍬", "🍫", "🍓", "🍎", "🍕", "🌮", "🥐", "🍙",

  // Objects & Symbols
  "💎", "🎮", "🎨", "🎭", "🎪", "🎯", "🔮", "⚡", "🎵", "🎶",
  "📚", "🎬", "🎤", "🎧", "🎸", "🥁", "🎹", "🖼️",

  // Professional & Modern
  "💻", "⌨️", "🖥️", "📱", "💡", "🔍", "📊", "📈", "🎯", "🎓", 
  "📝", "✏️", "🔧", "⚙️", "🛠️", "📅", "📌", "💼", "🗂️", "📁", 
  "🔑", "🎉", "🌐", "📡", "🔋", "⚡", "💪",

  // Hearts & Positive Symbols
  "❤️", "🧡", "💛", "💚", "💙", "💜", "🤎", "🖤", "🤍", "💖", "💗", "💓", "💝", "✨"
];

export default function AvatarGenerator({ initialValue, onSave }: AvatarGeneratorProps) {
  // Emoji-style avatar state - initialize once with stable defaults or from props
  const [notionColor, setNotionColor] = useState(() => {
    if (typeof initialValue === 'object' && initialValue !== null) {
      return (initialValue as EmojiStyleAvatar).color;
    } else if (typeof initialValue === 'string' && initialValue.includes('|')) {
      // Try to parse from pipe-separated format
      const parts = initialValue.split('|');
      if (parts.length >= 1 && parts[0]) {
        return parts[0];
      }
    }
    return getRandomItem(COLORS);
  });
  
  const [notionEmoji, setNotionEmoji] = useState(() => {
    if (typeof initialValue === 'object' && initialValue !== null) {
      return (initialValue as EmojiStyleAvatar).emoji;
    } else if (typeof initialValue === 'string' && initialValue.includes('|')) {
      // Try to parse from pipe-separated format
      const parts = initialValue.split('|');
      if (parts.length >= 2 && parts[1]) {
        return parts[1];
      }
    }
    return getRandomItem(EMOJI_OPTIONS);
  });

  // Helper function to get random array item
  function getRandomItem<T>(items: T[]): T {
    return items[Math.floor(Math.random() * items.length)];
  }

  const generateRandomNotion = () => {
    setNotionColor(getRandomItem(COLORS));
    setNotionEmoji(getRandomItem(EMOJI_OPTIONS));
  };

  // Handle save
  const handleSave = () => {
    try {
      const value = { color: notionColor, emoji: notionEmoji };
      console.log('Saving emoji avatar:', value);
      onSave('notionStyle', value);
    } catch (error) {
      console.error('Error in handleSave:', error);
    }
  };

  return (
    <div className="flex flex-col space-y-6 p-8 bg-white rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-center mb-4">Choose Your Avatar</h2>
      
      <div className="space-y-6">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
            <div 
              className="w-32 h-32 flex items-center justify-center text-5xl rounded-lg"
              style={{ backgroundColor: notionColor }}
            >
              {notionEmoji}
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="space-y-3">
            <Label className="text-sm font-medium">Background Color</Label>
            <div className="grid grid-cols-8 gap-3 p-2 bg-gray-50 rounded-lg">
              {COLORS.map((color) => (
                <button
                  key={color}
                  className={`w-10 h-10 rounded-lg transition-transform hover:scale-110 ${notionColor === color ? 'ring-2 ring-black ring-offset-2' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setNotionColor(color)}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
          </div>
          
          <div className="space-y-3">
            <Label className="text-sm font-medium">Choose Emoji</Label>
            <div className="grid grid-cols-8 gap-2 max-h-48 overflow-y-auto p-2 bg-gray-50 rounded-lg">
              {EMOJI_OPTIONS.map((emoji, index) => (
                <button
                  key={`emoji-${index}-${emoji}`}
                  className={`w-10 h-10 rounded-lg hover:bg-white transition-all ${notionEmoji === emoji ? 'bg-white shadow-md' : ''}`}
                  onClick={() => setNotionEmoji(emoji)}
                  aria-label={`Select emoji ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          
          <Button onClick={generateRandomNotion} variant="outline" className="w-full py-6">
            <Shuffle className="w-5 h-5 mr-2" />
            Generate Random
          </Button>
        </div>
      </div>
      
      <Button onClick={handleSave} className="w-full py-6 mt-6 text-lg font-medium">
        <Check className="w-5 h-5 mr-2" />
        Save Avatar
      </Button>
    </div>
  );
}