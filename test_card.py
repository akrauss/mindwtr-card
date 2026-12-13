from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
 p=b.new_page(viewport={"width":960,"height":710})
 p.set_default_timeout(2000)
 p.on("pageerror",lambda e: print(e))
 p.goto(Path("preview.html").resolve().as_uri())
 p.screenshot(path="/tmp/mwshot.png",full_page=True)
 for design in ["classic","m3"]:
  p.reload()
  c=p.locator("#"+design)
  assert c.locator(".row").count()==6
  assert c.locator("nav button").evaluate_all("bs=>bs.every(b=>b.scrollWidth<=b.clientWidth+1)")
  c.locator(".row select").first.select_option("waiting")
  assert p.evaluate("calls[0].target.entity_id==='todo.open' && calls[0].args.uid==='0' && calls[0].args.status==='waiting'")
  c.locator("[data-key=waiting]").click()
  assert c.locator(".row").count()==2
  c.locator(".task").first.click()
  c.locator("[name=summary]").fill("Test <img>")
  c.get_by_text("Speichern").click()
  c.get_by_text("Test <img>").wait_for()
  c.locator(".row input").first.click()
  assert c.locator(".row").count()==1
  c.locator("header button").click()
  c.locator("[name=summary]").fill("Neu")
  c.get_by_text("Speichern").click()
  assert p.evaluate("calls.at(-1).target.entity_id==='todo.waiting'")
  p.set_viewport_size({"width":360,"height":760})
  assert p.evaluate("document.documentElement.scrollWidth<=360")
  p.reload()
  c.evaluate("(el,d)=>el.setConfig({design:d,view:'mini',limit:1})",design)
  assert c.locator("nav").count()==0 and c.locator(".row").count()==1
  assert "Fahrrad" in c.locator(".task").inner_text()
  c.locator("input").click()
  assert "Paket" in c.locator(".task").inner_text()
  c.locator("select").select_option("waiting")
  assert c.locator(".row").count()==0
  assert p.evaluate("calls.at(-1).target.entity_id==='todo.next'")
  c.evaluate("(el,d)=>el.setConfig({design:d,view:'mini',list:'open',limit:3})",design)
  assert c.locator(".row").count()==3
  p.evaluate("document.querySelectorAll('mindwtr-card').forEach(c=>c.remove())")
  assert p.evaluate("subs.size===0")
  print(design,"OK")
 b.close()
