// The Pro Se Companion - Main Application
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the map
    initializeMap().then(function() {
        setupMapInteraction();
    });

    // Build the state directory table
    buildStateDirectory();

    // Build and wire up mobile state selector dropdown
    buildMobileDropdown();

    // Back button
    document.getElementById('back-btn').addEventListener('click', function() {
        showMap();
    });

    // Watch the Latest Episode button and modal player
    setupLatestEpisodePlayer();
});

function buildStateDirectory() {
    var tbodyLeft = document.getElementById('state-directory-tbody-left');
    var tbodyRight = document.getElementById('state-directory-tbody-right');
    if (!tbodyLeft || !tbodyRight) return;

    // Sort states alphabetically by name
    var abbrs = Object.keys(stateData);
    abbrs.sort(function(a, b) {
        return stateData[a].name.localeCompare(stateData[b].name);
    });

    // Split: first 25 US states in left column,
    // remaining states plus territories in right column.
    // Territories always go in the right column.
    var territories = ['DC', 'PR', 'GU', 'VI', 'AS', 'MP'];
    var statesOnly = abbrs.filter(function(abbr) {
        return territories.indexOf(abbr) === -1;
    });
    var leftAbbrs = statesOnly.slice(0, 25);
    var rightAbbrs = statesOnly.slice(25).concat(
        abbrs.filter(function(abbr) {
            return territories.indexOf(abbr) !== -1;
        })
    );

    // Sort right column alphabetically by name
    rightAbbrs.sort(function(a, b) {
        return stateData[a].name.localeCompare(stateData[b].name);
    });

    leftAbbrs.forEach(function(abbr) {
        tbodyLeft.appendChild(createDirectoryRow(abbr));
    });

    rightAbbrs.forEach(function(abbr) {
        tbodyRight.appendChild(createDirectoryRow(abbr));
    });
}

function createDirectoryRow(abbr) {
    var s = stateData[abbr];
    var tr = document.createElement('tr');

    var tdState = document.createElement('td');
    tdState.innerHTML = '<strong>' + s.name + '</strong>';
    tr.appendChild(tdState);

    var tdLinks = document.createElement('td');
    var linksHtml = '<a href="' + s.judiciary.url + '" target="_blank" rel="noopener">Official Court Website</a><br>';
    linksHtml += '<a href="' + s.selfHelp.url + '" target="_blank" rel="noopener">Self-Help Resources</a>';
    // Add e-filing link for Maryland (MDEC) as shown in the PDF
    if (abbr === 'MD') {
        linksHtml += '<br><a href="https://mdecportal.courts.state.md.us/mdec/" target="_blank" rel="noopener">E-Filing (MDEC)</a>';
        linksHtml += '<br><a href="https://www.peoples-law.org/" target="_blank" rel="noopener">Law Library</a>';
    }
    tdLinks.innerHTML = linksHtml;
    tr.appendChild(tdLinks);

    return tr;
}

function setupMapInteraction() {
    var mapContainer = document.getElementById('map-container');
    var tooltip = createTooltip();

    // Event delegation for state clicks
    mapContainer.addEventListener('click', function(e) {
        var target = e.target.closest('[data-state]');
        if (target) {
            var stateAbbr = target.getAttribute('data-state');
            if (stateData[stateAbbr]) {
                showStatePanel(stateAbbr);
            }
        }
    });

    // Tooltip on hover
    mapContainer.addEventListener('mousemove', function(e) {
        var target = e.target.closest('[data-state]');
        if (target) {
            var stateAbbr = target.getAttribute('data-state');
            var data = stateData[stateAbbr];
            if (data) {
                tooltip.textContent = data.name;
                tooltip.style.display = 'block';
                tooltip.style.left = (e.clientX + 15) + 'px';
                tooltip.style.top = (e.clientY - 10) + 'px';
            }
        } else {
            tooltip.style.display = 'none';
        }
    });

    mapContainer.addEventListener('mouseleave', function() {
        tooltip.style.display = 'none';
    });
}

function createTooltip() {
    var tooltip = document.createElement('div');
    tooltip.className = 'state-tooltip';
    document.body.appendChild(tooltip);
    return tooltip;
}

function showStatePanel(stateAbbr) {
    var data = stateData[stateAbbr];
    if (!data) return;

    // Hide map, show panel
    document.getElementById('map-section').style.display = 'none';
    var panel = document.getElementById('state-panel');
    panel.classList.add('active');

    // Set state name
    document.getElementById('state-name').textContent = data.name;

    // Build resources grid
    var grid = document.getElementById('resources-grid');
    grid.innerHTML = '';

    grid.appendChild(createResourceCard('Official Judiciary', 'courthouse', [data.judiciary]));
    grid.appendChild(createResourceCard('Court Rules & Procedures', 'rules', [data.courtRules]));
    grid.appendChild(createResourceCard('Statutes & Laws', 'laws', [data.statutes]));
    grid.appendChild(createResourceCard('Self-Help / Pro Se Center', 'selfhelp', [data.selfHelp]));
    grid.appendChild(createResourceCard('Free Legal Aid & Resources', 'legalaid', data.legalAid));
    grid.appendChild(createResourceCard('National Resources', 'national', [
        { name: 'LawHelp.org - Find Local Help', url: 'https://www.lawhelp.org/' },
        { name: 'Legal Services Corporation', url: 'https://www.lsc.gov/about-lsc/what-legal-aid/get-legal-help' },
        { name: 'ABA Free Legal Answers', url: 'https://abafreelegalanswers.org/' },
        { name: 'Cornell Law - Legal Information', url: 'https://www.law.cornell.edu/' },
        { name: 'CourtListener - Free Case Law', url: 'https://www.courtlistener.com/' }
    ]));

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function createResourceCard(title, iconType, links) {
    var card = document.createElement('div');
    card.className = 'resource-card';

    var icons = {
        courthouse: '\u{1F3DB}',
        rules: '\u{1F4DC}',
        laws: '\u{1F4D6}',
        selfhelp: '\u{1F4CB}',
        legalaid: '\u{1F91D}',
        national: '\u{1F1FA}\u{1F1F8}'
    };

    var h3 = document.createElement('h3');
    h3.innerHTML = '<span class="icon">' + (icons[iconType] || '') + '</span> ' + title;
    card.appendChild(h3);

    var ul = document.createElement('ul');
    links.forEach(function(link) {
        if (link && link.url) {
            var li = document.createElement('li');
            var a = document.createElement('a');
            a.href = link.url;
            a.textContent = link.name;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            li.appendChild(a);
            ul.appendChild(li);
        }
    });
    card.appendChild(ul);

    return card;
}

function showMap() {
    document.getElementById('state-panel').classList.remove('active');
    document.getElementById('map-section').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function buildMobileDropdown() {
    var dropdown = document.getElementById('state-dropdown');
    if (!dropdown) return;

    // Get all states/territories sorted by name
    var abbrs = Object.keys(stateData);
    abbrs.sort(function(a, b) {
        return stateData[a].name.localeCompare(stateData[b].name);
    });

    // Populate dropdown
    abbrs.forEach(function(abbr) {
        var option = document.createElement('option');
        option.value = abbr;
        option.textContent = stateData[abbr].name;
        dropdown.appendChild(option);
    });

    // Handle selection
    dropdown.addEventListener('change', function() {
        var selected = dropdown.value;
        if (selected && stateData[selected]) {
            showStatePanel(selected);
            dropdown.value = ''; // Reset for next use
        }
    });
}

function setupLatestEpisodePlayer() {
    var watchBtn = document.getElementById('watch-latest-btn');
    var dialog = document.getElementById('latest-episode-dialog');
    var videoContainer = document.getElementById('latest-dialog-video');
    if (!watchBtn || !dialog || !videoContainer) return;

    // Fallback to the latest known episode (used immediately and if offline/file://)
    var latestEpisode = {
        number: 'Episode 6',
        title: 'Sentence Over, Still Paying for It? Coram Nobis in Maryland (and Every Mistake We Made)',
        pageUrl: 'episodes/episode-06.html',
        videoId: 'Fb9WkE4FRJ0'
    };

    var captionEl = document.getElementById('watch-latest-caption');
    var labelEl = document.getElementById('latest-dialog-label');
    var titleEl = document.getElementById('latest-episode-dialog-title');
    var pageLinkEl = document.getElementById('latest-dialog-page-link');
    var ytLinkEl = document.getElementById('latest-dialog-yt-link');

    function updateEpisodeUI() {
        if (captionEl) {
            captionEl.textContent = latestEpisode.number + ': ' + latestEpisode.title;
        }
        if (labelEl) {
            labelEl.textContent = 'Latest Episode \u00B7 ' + latestEpisode.number;
        }
        if (titleEl) {
            titleEl.textContent = latestEpisode.title;
        }
        if (pageLinkEl) {
            pageLinkEl.href = latestEpisode.pageUrl;
        }
        if (ytLinkEl && latestEpisode.videoId) {
            ytLinkEl.href = 'https://youtu.be/' + latestEpisode.videoId;
        }
    }

    function extractYouTubeId(text) {
        if (!text) return '';
        var match = text.match(/youtube(?:-nocookie)?\.com\/embed\/([A-Za-z0-9_-]{11})/) ||
                    text.match(/youtu\.be\/([A-Za-z0-9_-]{11})/);
        return match ? match[1] : '';
    }

    function fetchLatestEpisode() {
        if (typeof fetch !== 'function' || window.location.protocol === 'file:') {
            return Promise.resolve();
        }

        return fetch('episodes/index.html', { cache: 'no-cache' })
            .then(function(res) {
                if (!res.ok) throw new Error('Failed to load episodes index');
                return res.text();
            })
            .then(function(html) {
                var doc = new DOMParser().parseFromString(html, 'text/html');
                var cards = doc.querySelectorAll('.episode-list .episode-card');
                if (!cards.length) return;

                var lastCard = cards[cards.length - 1];
                var href = lastCard.getAttribute('href');
                if (!href) return;

                var epNumEl = lastCard.querySelector('.episode-number');
                var epTitleEl = lastCard.querySelector('h3');
                var pageUrl = href.indexOf('http') === 0 || href.indexOf('episodes/') === 0
                    ? href
                    : 'episodes/' + href.replace(/^\.\//, '');

                var discovered = {
                    number: epNumEl ? epNumEl.textContent.trim() : latestEpisode.number,
                    title: epTitleEl ? epTitleEl.textContent.trim() : latestEpisode.title,
                    pageUrl: pageUrl,
                    videoId: ''
                };

                return fetch(pageUrl, { cache: 'no-cache' })
                    .then(function(epRes) {
                        if (!epRes.ok) throw new Error('Failed to load latest episode page');
                        return epRes.text();
                    })
                    .then(function(epHtml) {
                        var epDoc = new DOMParser().parseFromString(epHtml, 'text/html');
                        var iframe = epDoc.querySelector('.ep-video iframe, iframe[src*="youtube"]');
                        var ogVideo = epDoc.querySelector('meta[property="og:video"]');
                        var ytId = extractYouTubeId(iframe ? iframe.getAttribute('src') : '') ||
                                   extractYouTubeId(ogVideo ? ogVideo.getAttribute('content') : '') ||
                                   extractYouTubeId(epHtml);

                        if (ytId) {
                            discovered.videoId = ytId;
                            latestEpisode = discovered;
                            updateEpisodeUI();
                        }
                    });
            })
            .catch(function() {
                // Keep fallback episode silently
            });
    }

    function openPlayer() {
        updateEpisodeUI();
        videoContainer.innerHTML = '';

        if (latestEpisode.videoId) {
            var iframe = document.createElement('iframe');
            iframe.src = 'https://www.youtube-nocookie.com/embed/' + latestEpisode.videoId + '?autoplay=1&rel=0';
            iframe.title = latestEpisode.number + ': ' + latestEpisode.title;
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
            iframe.referrerPolicy = 'strict-origin-when-cross-origin';
            iframe.allowFullscreen = true;
            videoContainer.appendChild(iframe);
        }

        if (typeof dialog.showModal === 'function') {
            dialog.showModal();
        } else {
            window.location.href = latestEpisode.pageUrl;
        }
    }

    watchBtn.addEventListener('click', openPlayer);

    dialog.addEventListener('close', function() {
        // Unload iframe so audio/video stops immediately when closed
        videoContainer.innerHTML = '';
        dialog.returnValue = '';
    });

    // Fallback for browsers without native closedby="any" support (e.g. Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
        var pressedOutside = false;
        function isOutside(e) {
            var r = dialog.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        }
        dialog.addEventListener('pointerdown', function(e) {
            pressedOutside = isOutside(e);
        });
        dialog.addEventListener('pointerup', function(e) {
            if (pressedOutside && isOutside(e)) {
                dialog.close();
            }
        });
    }

    updateEpisodeUI();
    fetchLatestEpisode();
}
