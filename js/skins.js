export const SKINS = {

    standard: {

        name: "Clássica",

        rarity: "default"

    },


    gold: {

        name: "Ouro",

        rarity: "premium"

    },


    diamond: {

        name: "Diamante",

        rarity: "premium"

    },


    angola: {

        name: "Colecção Angola",

        rarity: "limited"

    }

};


export function getSkin(piece) {

    return SKINS[piece.skin] || SKINS.standard;

}


export function setSkin(piece, skinId) {

    if (!SKINS[skinId]) {

        return false;

    }

    piece.skin = skinId;

    return true;

}
