import { createGame, command } from './engine.js';
import { gameView } from './view.js';
import { encodeSave, decodeSave } from './save.js';
// A local prototype persistence adapter. Simulation code never calls browser APIs.
const KEY='aoba-coach-v1';
export function createController(storage) {
  let world=null;
  return {
    hasSaved(){try{return !!storage?.getItem(KEY);}catch{return false;}},
    start(seed,name){world=createGame(seed,name);return gameView(world);},
    view(){return world?gameView(world):null;},
    dispatch(type,args){if(!world)throw Error('先にゲームを開始してください。');command(world,type,args);return gameView(world);},
    save(){if(!world)throw Error('保存するゲームがありません。');if(!storage)throw Error('ブラウザの保存領域を利用できません。');const data=encodeSave(world);storage.setItem(KEY,data);return data;},
    export(){if(!world)throw Error('保存するゲームがありません。');return encodeSave(world);},
    load(text){const next=decodeSave(text??storage?.getItem(KEY));world=next;return gameView(world);},
  };
}
