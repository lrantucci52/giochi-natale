# Un dito vero sullo schermo dell'iPhone simulato, con i tempi giusti: resta collegato, e più tocchi di fila partono con un messaggio solo.
# Legge righe JSON [[x, y, quanto dura, pausa dopo], …] e risponde «ok».
import asyncio, json, logging, shutil, sys
from idb.common.hid import tap_to_events
from idb.common.types import HIDDelay
from idb.grpc.management import ClientManager
async def main():
    m = ClientManager(companion_path=shutil.which('idb_companion'), logger=logging.getLogger('dito'))
    async with m.from_udid(udid=sys.argv[1]) as c:
        print('pronto', flush=True)
        while riga := await asyncio.get_event_loop().run_in_executor(None, sys.stdin.readline):
            try:
                ev = []
                for x, y, dura, pausa in json.loads(riga):
                    ev += tap_to_events(x, y, dura or None)
                    if pausa: ev.append(HIDDelay(duration=pausa))
                await c.send_events(ev)
                print('ok', flush=True)
            except Exception as e: print('errore ' + repr(e)[:300].replace('\n', ' '), flush=True)
asyncio.run(main())
