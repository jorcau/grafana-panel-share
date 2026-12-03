VERSION := $(shell sed -n 's/.*"version": "\(.*\)".*/\1/p' manifest.json)
SOURCES := background.js content.js lib.js options.html options.js icons
CHROME_ZIP := dist/panel-share-chrome-$(VERSION).zip
FIREFOX_ZIP := dist/panel-share-firefox-$(VERSION).zip

.PHONY: test zip chrome firefox

test:
	node --test

zip: chrome firefox

chrome: test
	mkdir -p dist
	rm -f $(CHROME_ZIP)
	zip -q -r $(CHROME_ZIP) manifest.json $(SOURCES)
	@echo $(CHROME_ZIP)

firefox: test
	rm -rf dist/firefox $(FIREFOX_ZIP)
	mkdir -p dist/firefox
	cp -R $(SOURCES) dist/firefox/
	node scripts/firefox-manifest.js manifest.json > dist/firefox/manifest.json
	cd dist/firefox && zip -q -r ../$(notdir $(FIREFOX_ZIP)) .
	@echo $(FIREFOX_ZIP)
