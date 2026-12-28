// GERADO por game/tools/art/build.js - nao edite a mao (rode: node game/tools/art/build.js)
// Indice de quadro i -> coluna i % cols, linha floor(i / cols). Animacoes *_right sao espelhadas pelo motor.
window.ART = {
  "tiles": {
    "src": "assets/tiles.png",
    "size": 16,
    "cols": 8,
    "defs": {
      "grass": [0, 1, 2],
      "grass_flowers": [3, 4],
      "forest_floor": [5, 6],
      "path": [7, 8],
      "sand": [9, 10],
      "tree": [11, 12, 13],
      "bush": [14],
      "rock": [15, 16],
      "fence": [17],
      "water": { "anim": [18, 19, 20], "fps": 3 },
      "bridge": [21],
      "house_wall": [22, 23],
      "roof": [24],
      "house_window": [25],
      "house_door": [26],
      "shallow_water": { "anim": [27, 28, 29], "fps": 3 },
      "wood_floor": [30, 31],
      "wood_wall": [32],
      "shelf": [33, 34],
      "cave_floor": [35, 36],
      "cave_wall": [37, 38],
      "ruin_floor": [39, 40],
      "ruin_wall": [41, 42],
      "tower_floor": [43, 44],
      "tower_wall": [45, 46],
      "stairs": [47],
      "void": [48],
      "carpet": [49],
      "mushrooms": [50],
      "grave": [51],
      "lava_crack": { "anim": [52, 53, 54, 55], "fps": 4 },
      "cliff": [56, 57]
    }
  },
  "sprites": {
    "hero": {
      "src": "assets/hero.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle_down": { "f": [0], "fps": 1 },
        "idle_up": { "f": [1], "fps": 1 },
        "idle_right": { "f": [2], "fps": 1 },
        "walk_down": { "f": [3, 4, 5, 4], "fps": 8 },
        "walk_up": { "f": [6, 7, 8, 7], "fps": 8 },
        "walk_right": { "f": [9, 10, 11, 12], "fps": 8 },
        "attack_down": { "f": [13, 14, 15], "fps": 16 },
        "attack_up": { "f": [16, 17, 18], "fps": 16 },
        "attack_right": { "f": [19, 20, 21], "fps": 16 },
        "hurt": { "f": [22], "fps": 1 },
        "item_get": { "f": [23], "fps": 1 }
      }
    },
    "pipo": {
      "src": "assets/pipo.png",
      "w": 8,
      "h": 8,
      "cols": 3,
      "anims": {
        "idle": { "f": [0, 1, 2, 1], "fps": 6 }
      }
    },
    "tereza": {
      "src": "assets/tereza.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle_down": { "f": [0, 1], "fps": 1.5 },
        "idle_up": { "f": [2], "fps": 1 },
        "idle_right": { "f": [3], "fps": 1 },
        "walk_down": { "f": [4, 5, 6, 5], "fps": 8 },
        "walk_up": { "f": [7, 8, 9, 8], "fps": 8 },
        "walk_right": { "f": [10, 11, 12, 13], "fps": 8 }
      }
    },
    "bento": {
      "src": "assets/bento.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle_down": { "f": [0, 1], "fps": 1.5 },
        "idle_up": { "f": [2], "fps": 1 },
        "idle_right": { "f": [3], "fps": 1 },
        "walk_down": { "f": [4, 5, 6, 5], "fps": 8 },
        "walk_up": { "f": [7, 8, 9, 8], "fps": 8 },
        "walk_right": { "f": [10, 11, 12, 13], "fps": 8 }
      }
    },
    "mira": {
      "src": "assets/mira.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle_down": { "f": [0, 1], "fps": 1.5 },
        "idle_up": { "f": [2], "fps": 1 },
        "idle_right": { "f": [3], "fps": 1 },
        "walk_down": { "f": [4, 5, 6, 5], "fps": 8 },
        "walk_up": { "f": [7, 8, 9, 8], "fps": 8 },
        "walk_right": { "f": [10, 11, 12, 13], "fps": 8 }
      }
    },
    "juca": {
      "src": "assets/juca.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle_down": { "f": [0, 1], "fps": 1.5 },
        "idle_up": { "f": [2], "fps": 1 },
        "idle_right": { "f": [3], "fps": 1 },
        "walk_down": { "f": [4, 5, 6, 5], "fps": 8 },
        "walk_up": { "f": [7, 8, 9, 8], "fps": 8 },
        "walk_right": { "f": [10, 11, 12, 13], "fps": 8 }
      }
    },
    "nino": {
      "src": "assets/nino.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle_down": { "f": [0, 1], "fps": 1.5 },
        "idle_up": { "f": [2], "fps": 1 },
        "idle_right": { "f": [3], "fps": 1 },
        "walk_down": { "f": [4, 5, 6, 5], "fps": 8 },
        "walk_up": { "f": [7, 8, 9, 8], "fps": 8 },
        "walk_right": { "f": [10, 11, 12, 13], "fps": 8 }
      }
    },
    "vesper_human": {
      "src": "assets/vesper_human.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle_down": { "f": [0, 1], "fps": 1.5 },
        "idle_up": { "f": [2], "fps": 1 },
        "idle_right": { "f": [3], "fps": 1 },
        "walk_down": { "f": [4, 5, 6, 5], "fps": 8 },
        "walk_up": { "f": [7, 8, 9, 8], "fps": 8 },
        "walk_right": { "f": [10, 11, 12, 13], "fps": 8 }
      }
    },
    "villager_a": {
      "src": "assets/villager_a.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle_down": { "f": [0, 1], "fps": 1.5 },
        "idle_up": { "f": [2], "fps": 1 },
        "idle_right": { "f": [3], "fps": 1 },
        "walk_down": { "f": [4, 5, 6, 5], "fps": 8 },
        "walk_up": { "f": [7, 8, 9, 8], "fps": 8 },
        "walk_right": { "f": [10, 11, 12, 13], "fps": 8 }
      }
    },
    "villager_b": {
      "src": "assets/villager_b.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle_down": { "f": [0, 1], "fps": 1.5 },
        "idle_up": { "f": [2], "fps": 1 },
        "idle_right": { "f": [3], "fps": 1 },
        "walk_down": { "f": [4, 5, 6, 5], "fps": 8 },
        "walk_up": { "f": [7, 8, 9, 8], "fps": 8 },
        "walk_right": { "f": [10, 11, 12, 13], "fps": 8 }
      }
    },
    "slime": {
      "src": "assets/slime.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle": { "f": [0, 1], "fps": 6 },
        "hop": { "f": [2, 3, 4, 5], "fps": 8 }
      }
    },
    "bat": {
      "src": "assets/bat.png",
      "w": 16,
      "h": 16,
      "cols": 3,
      "anims": {
        "fly": { "f": [0, 1, 2, 1], "fps": 8 }
      }
    },
    "crab": {
      "src": "assets/crab.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "walk": { "f": [0, 1, 2, 3], "fps": 8 }
      }
    },
    "scarab": {
      "src": "assets/scarab.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "walk": { "f": [0, 1], "fps": 8 },
        "charge": { "f": [2, 3], "fps": 10 }
      }
    },
    "wisp": {
      "src": "assets/wisp.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "float": { "f": [0, 1, 2, 3], "fps": 6 },
        "shoot": { "f": [4, 5], "fps": 10 }
      }
    },
    "shade": {
      "src": "assets/shade.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle_down": { "f": [0], "fps": 1 },
        "walk_down": { "f": [1, 2, 3, 2], "fps": 8 },
        "walk_up": { "f": [4, 5, 6, 5], "fps": 8 },
        "walk_right": { "f": [7, 8, 9, 10], "fps": 8 }
      }
    },
    "vesper_boss": {
      "src": "assets/vesper_boss.png",
      "w": 48,
      "h": 48,
      "cols": 4,
      "anims": {
        "idle": { "f": [0, 1, 2, 3], "fps": 5 },
        "cast": { "f": [4, 5, 6, 7], "fps": 6 },
        "hurt": { "f": [8, 9], "fps": 10 },
        "teleport": { "f": [10, 11, 12, 13, 14, 15], "fps": 10 },
        "shielded": { "f": [16, 17, 18, 19], "fps": 6 },
        "death": { "f": [8, 20, 21, 22, 23, 24, 25, 26], "fps": 8 }
      }
    },
    "chest": {
      "src": "assets/chest.png",
      "w": 16,
      "h": 16,
      "cols": 2,
      "anims": {
        "closed": { "f": [0], "fps": 1 },
        "open": { "f": [1], "fps": 1 }
      }
    },
    "block": {
      "src": "assets/block.png",
      "w": 16,
      "h": 16,
      "cols": 1,
      "anims": {
        "idle": { "f": [0], "fps": 1 }
      }
    },
    "plate": {
      "src": "assets/plate.png",
      "w": 16,
      "h": 16,
      "cols": 2,
      "anims": {
        "up": { "f": [0], "fps": 1 },
        "down": { "f": [1], "fps": 1 }
      }
    },
    "brazier": {
      "src": "assets/brazier.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "unlit": { "f": [0], "fps": 1 },
        "lit": { "f": [1, 2, 3, 4], "fps": 10 }
      }
    },
    "bramble": {
      "src": "assets/bramble.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle": { "f": [0], "fps": 1 },
        "burn": { "f": [1, 2, 3, 4], "fps": 10 }
      }
    },
    "door": {
      "src": "assets/door.png",
      "w": 16,
      "h": 16,
      "cols": 1,
      "anims": {
        "locked": { "f": [0], "fps": 1 }
      }
    },
    "gate": {
      "src": "assets/gate.png",
      "w": 16,
      "h": 16,
      "cols": 1,
      "anims": {
        "closed": { "f": [0], "fps": 1 }
      }
    },
    "seal": {
      "src": "assets/seal.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "closed": { "f": [0], "fps": 1 },
        "open": { "f": [1, 2, 3, 4], "fps": 10 }
      }
    },
    "save_crystal": {
      "src": "assets/save_crystal.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle": { "f": [0, 1, 2, 3], "fps": 5 }
      }
    },
    "heart_container": {
      "src": "assets/heart_container.png",
      "w": 16,
      "h": 16,
      "cols": 2,
      "anims": {
        "idle": { "f": [0, 1], "fps": 2 }
      }
    },
    "ember_green": {
      "src": "assets/ember_green.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle": { "f": [0, 1, 2, 3], "fps": 8 }
      }
    },
    "ember_blue": {
      "src": "assets/ember_blue.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle": { "f": [0, 1, 2, 3], "fps": 8 }
      }
    },
    "ember_gold": {
      "src": "assets/ember_gold.png",
      "w": 16,
      "h": 16,
      "cols": 4,
      "anims": {
        "idle": { "f": [0, 1, 2, 3], "fps": 8 }
      }
    },
    "key": {
      "src": "assets/key.png",
      "w": 16,
      "h": 16,
      "cols": 1,
      "anims": {
        "idle": { "f": [0], "fps": 1 }
      }
    },
    "potion": {
      "src": "assets/potion.png",
      "w": 16,
      "h": 16,
      "cols": 1,
      "anims": {
        "idle": { "f": [0], "fps": 1 }
      }
    },
    "sign": {
      "src": "assets/sign.png",
      "w": 16,
      "h": 16,
      "cols": 1,
      "anims": {
        "idle": { "f": [0], "fps": 1 }
      }
    },
    "orb": {
      "src": "assets/orb.png",
      "w": 16,
      "h": 16,
      "cols": 3,
      "anims": {
        "off": { "f": [0], "fps": 1 },
        "on": { "f": [1, 2], "fps": 6 }
      }
    },
    "lighthouse_lens": {
      "src": "assets/lighthouse_lens.png",
      "w": 32,
      "h": 32,
      "cols": 4,
      "anims": {
        "idle": { "f": [0, 1, 2, 3], "fps": 4 }
      }
    },
    "shadow_orb": {
      "src": "assets/shadow_orb.png",
      "w": 8,
      "h": 8,
      "cols": 2,
      "anims": {
        "idle": { "f": [0, 1], "fps": 8 }
      }
    },
    "light_bolt": {
      "src": "assets/light_bolt.png",
      "w": 8,
      "h": 8,
      "cols": 2,
      "anims": {
        "idle": { "f": [0, 1], "fps": 12 }
      }
    },
    "slash": {
      "src": "assets/slash.png",
      "w": 16,
      "h": 16,
      "cols": 3,
      "anims": {
        "slash_right": { "f": [0, 1, 2], "fps": 16 },
        "slash_down": { "f": [3, 4, 5], "fps": 16 },
        "slash_up": { "f": [6, 7, 8], "fps": 16 }
      }
    },
    "poof": {
      "src": "assets/poof.png",
      "w": 16,
      "h": 16,
      "cols": 5,
      "anims": {
        "idle": { "f": [0, 1, 2, 3, 4], "fps": 12 },
        "poof": { "f": [0, 1, 2, 3, 4], "fps": 12 }
      }
    },
    "spark": {
      "src": "assets/spark.png",
      "w": 8,
      "h": 8,
      "cols": 3,
      "anims": {
        "idle": { "f": [0, 1, 2], "fps": 15 },
        "spark": { "f": [0, 1, 2], "fps": 15 }
      }
    },
    "beam": {
      "src": "assets/beam.png",
      "w": 16,
      "h": 16,
      "cols": 3,
      "anims": {
        "warn": { "f": [0, 1], "fps": 8 },
        "fire": { "f": [2, 3, 4], "fps": 12 }
      }
    },
    "ui": {
      "src": "assets/ui.png",
      "w": 8,
      "h": 8,
      "cols": 8,
      "anims": {
        "heart_full": { "f": [0], "fps": 1 },
        "heart_half": { "f": [1], "fps": 1 },
        "heart_empty": { "f": [2], "fps": 1 },
        "key": { "f": [3], "fps": 1 },
        "ember_green": { "f": [4], "fps": 1 },
        "ember_blue": { "f": [5], "fps": 1 },
        "ember_gold": { "f": [6], "fps": 1 },
        "potion": { "f": [7], "fps": 1 },
        "lantern": { "f": [8], "fps": 1 },
        "sword": { "f": [9], "fps": 1 }
      }
    },
    "portraits": {
      "src": "assets/portraits.png",
      "w": 32,
      "h": 32,
      "cols": 3,
      "anims": {
        "hero": { "f": [0], "fps": 1 },
        "pipo": { "f": [1], "fps": 1 },
        "tereza": { "f": [2], "fps": 1 },
        "bento": { "f": [3], "fps": 1 },
        "mira": { "f": [4], "fps": 1 },
        "juca": { "f": [5], "fps": 1 },
        "nino": { "f": [6], "fps": 1 },
        "vesper": { "f": [7], "fps": 1 },
        "villager": { "f": [8], "fps": 1 }
      }
    }
  },
  "font": {
    "src": "assets/font.png",
    "cw": 6,
    "ch": 8,
    "cols": 16,
    "chars": " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u00c1\u00c0\u00c2\u00c3\u00c9\u00ca\u00cd\u00d3\u00d4\u00d5\u00da\u00c7\u00e1\u00e0\u00e2\u00e3\u00e9\u00ea\u00ed\u00f3\u00f4\u00f5\u00fa\u00e7\u2026\u2014\u2665"
  },
  "images": {
    "title": "assets/title.png",
    "ending": "assets/ending.png"
  }
};
