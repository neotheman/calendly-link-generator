# Calendly Link Generator — Integration Guide

This service generates one-time-use Calendly scheduling links. An existing bot in
another language/stack can call it over HTTP instead of reimplementing any
Calendly logic itself.

## Base URL

Runs locally by default: `http://localhost:3000`
For a separate bot process to reach it, deploy this service somewhere both
processes can access — same host, internal network, or a small always-on server.

## Auth

Every request needs:
```
Authorization: Bearer <API_KEY>
```
Set `API_KEY` in `.env`. Share the value with any integrating team via a secure
channel (secrets manager, password manager) — never in plaintext chat.

## Endpoints

### `GET /api/event-types`
Returns the list of available link types, as configured in `config.js`.

Response:
```json
[
  { "key": "example-event-one", "label": "Example Event One" },
  { "key": "example-event-two", "label": "Example Event Two" }
]
```

### `POST /api/generate-link`
Generates a fresh single-use Calendly link (dies after one booking).

Request body:
```json
{ "key": "example-event-one" }
```

Success response (200):
```json
{ "url": "https://calendly.com/d/xxxx-xxxx-xxx" }
```

Error response (400/401/500):
```json
{ "error": "human readable message" }
```

## Example Go handler (using discordgo)

Wire this into an existing slash command router. Assumes a slash command
`/generate-link` with a required string option `type` whose choices match the
`key` values from `/api/event-types` above.

```go
package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"

	"github.com/bwmarrin/discordgo"
)

const (
	linkGenBaseURL = "http://localhost:3000" // replace once hosted somewhere reachable
	linkGenAPIKey  = "REPLACE_ME"            // load from env/secret store, not hardcoded
	adminRoleName  = "Admin"
)

type generateLinkResponse struct {
	URL   string `json:"url"`
	Error string `json:"error"`
}

func hasAdminRole(s *discordgo.Session, guildID, userID string) bool {
	member, err := s.GuildMember(guildID, userID)
	if err != nil {
		return false
	}
	for _, roleID := range member.Roles {
		role, err := s.State.Role(guildID, roleID)
		if err == nil && role.Name == adminRoleName {
			return true
		}
	}
	return false
}

func handleGenerateLink(s *discordgo.Session, i *discordgo.InteractionCreate) {
	if !hasAdminRole(s, i.GuildID, i.Member.User.ID) {
		s.InteractionRespond(i.Interaction, &discordgo.InteractionResponse{
			Type: discordgo.InteractionResponseChannelMessageWithSource,
			Data: &discordgo.InteractionResponseData{
				Content: fmt.Sprintf("You need the \"%s\" role to use this.", adminRoleName),
				Flags:   discordgo.MessageFlagsEphemeral,
			},
		})
		return
	}

	key := i.ApplicationCommandData().Options[0].StringValue()

	reqBody, _ := json.Marshal(map[string]string{"key": key})
	req, _ := http.NewRequest("POST", linkGenBaseURL+"/api/generate-link", bytes.NewReader(reqBody))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+linkGenAPIKey)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		respondEphemeral(s, i, "Error reaching link generator: "+err.Error())
		return
	}
	defer resp.Body.Close()

	body, _ := io.ReadAll(resp.Body)
	var result generateLinkResponse
	json.Unmarshal(body, &result)

	if resp.StatusCode != http.StatusOK {
		respondEphemeral(s, i, "Error: "+result.Error)
		return
	}

	respondEphemeral(s, i, result.URL)
}

func respondEphemeral(s *discordgo.Session, i *discordgo.InteractionCreate, content string) {
	s.InteractionRespond(i.Interaction, &discordgo.InteractionResponse{
		Type: discordgo.InteractionResponseChannelMessageWithSource,
		Data: &discordgo.InteractionResponseData{
			Content: content,
			Flags:   discordgo.MessageFlagsEphemeral,
		},
	})
}
```

## Checklist for integrating with another bot
- Share the `API_KEY` value securely (not over chat).
- Deploy this service somewhere the other bot's process can reach.
- Confirm the `key` values in `config.js` match what the other bot expects.
