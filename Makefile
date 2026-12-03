VERSION := $(shell sed -n 's/.*"version": "\(.*\)".*/\1/p' manifest.json)
PACKAGE := dist/panel-share-$(VERSION).zip

.PHONY: test zip

test:
	node --test

zip: test
	mkdir -p dist
	rm -f $(PACKAGE)
	zip -q -r $(PACKAGE) manifest.json background.js content.js lib.js options.html options.js icons
	@echo $(PACKAGE)
