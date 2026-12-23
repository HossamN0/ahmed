
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "activity_log": {
                  Row: {
                    "category": string,"child_id": string | null,"day": string,"id": number,"image": string | null,"kind": string,"opens": number,"ref": string,"seconds": number,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category"?: string,"child_id"?: string | null,"day"?: string,"id"?: never,"image"?: string | null,"kind": string,"opens"?: number,"ref": string,"seconds"?: number,"title"?: string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "category"?: string,"child_id"?: string | null,"day"?: string,"id"?: never,"image"?: string | null,"kind"?: string,"opens"?: number,"ref"?: string,"seconds"?: number,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "activity_log_child_id_fkey"
      columns: ["child_id"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id"]
    }
                  ]
                },"admin_log": {
                  Row: {
                    "action": string,"admin_email": string | null,"admin_id": string | null,"at": string,"id": number,"row_key": string | null,"table_name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"admin_email"?: string | null,"admin_id"?: string | null,"at"?: string,"id"?: never,"row_key"?: string | null,"table_name": string
                  }
                  Update: {
                    "action"?: string,"admin_email"?: string | null,"admin_id"?: string | null,"at"?: string,"id"?: never,"row_key"?: string | null,"table_name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"admins": {
                  Row: {
                    "created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"assignments": {
                  Row: {
                    "class_id": string | null,"created_at": string,"due": string | null,"id": string,"image": string,"kind": string,"link": string,"note": string,"owner_id": string,"ref": string,"starts": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "class_id"?: string | null,"created_at"?: string,"due"?: string | null,"id"?: string,"image"?: string,"kind": string,"link": string,"note"?: string,"owner_id": string,"ref": string,"starts"?: string,"title": string
                  }
                  Update: {
                    "class_id"?: string | null,"created_at"?: string,"due"?: string | null,"id"?: string,"image"?: string,"kind"?: string,"link"?: string,"note"?: string,"owner_id"?: string,"ref"?: string,"starts"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "assignments_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    }
                  ]
                },"badges": {
                  Row: {
                    "category_slug": string | null,"description": string,"goal": number,"icon": string,"kind": string,"slug": string,"sort": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_slug"?: string | null,"description": string,"goal": number,"icon": string,"kind": string,"slug": string,"sort"?: number,"title": string
                  }
                  Update: {
                    "category_slug"?: string | null,"description"?: string,"goal"?: number,"icon"?: string,"kind"?: string,"slug"?: string,"sort"?: number,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "badges_category_slug_fkey"
      columns: ["category_slug"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["slug"]
    }
                  ]
                },"categories": {
                  Row: {
                    "decor": (string)[],"headline": string | null,"lessons_layout": string,"lessons_more": string | null,"orb_image": string,"path": Json | null,"short_title": string,"slug": string,"sort": number,"subtitle": string,"tagline_en": string | null,"title": string,"topic_shape": string
                  }
                  ComputedFields: never
                  Insert: {
                    "decor"?: (string)[],"headline"?: string | null,"lessons_layout"?: string,"lessons_more"?: string | null,"orb_image": string,"path"?: Json | null,"short_title": string,"slug": string,"sort"?: number,"subtitle": string,"tagline_en"?: string | null,"title": string,"topic_shape"?: string
                  }
                  Update: {
                    "decor"?: (string)[],"headline"?: string | null,"lessons_layout"?: string,"lessons_more"?: string | null,"orb_image"?: string,"path"?: Json | null,"short_title"?: string,"slug"?: string,"sort"?: number,"subtitle"?: string,"tagline_en"?: string | null,"title"?: string,"topic_shape"?: string
                  }
                  Relationships: [
                    
                  ]
                },"children": {
                  Row: {
                    "avatar": string,"birth_year": number,"class_id": string | null,"color": string,"created_at": string,"daily_minutes": number | null,"id": string,"name": string,"parent_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar"?: string,"birth_year": number,"class_id"?: string | null,"color"?: string,"created_at"?: string,"daily_minutes"?: number | null,"id"?: string,"name": string,"parent_id": string
                  }
                  Update: {
                    "avatar"?: string,"birth_year"?: number,"class_id"?: string | null,"color"?: string,"created_at"?: string,"daily_minutes"?: number | null,"id"?: string,"name"?: string,"parent_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "children_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    }
                  ]
                },"classes": {
                  Row: {
                    "age_label": string,"color": string,"created_at": string,"icon": string,"id": string,"name": string,"owner_id": string,"teacher": string
                  }
                  ComputedFields: never
                  Insert: {
                    "age_label"?: string,"color"?: string,"created_at"?: string,"icon"?: string,"id"?: string,"name": string,"owner_id": string,"teacher"?: string
                  }
                  Update: {
                    "age_label"?: string,"color"?: string,"created_at"?: string,"icon"?: string,"id"?: string,"name"?: string,"owner_id"?: string,"teacher"?: string
                  }
                  Relationships: [
                    
                  ]
                },"content_items": {
                  Row: {
                    "duration": string | null,"id": string,"link": string | null,"section": string,"sort": number,"tags": (string)[],"thumbnail": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "duration"?: string | null,"id": string,"link"?: string | null,"section": string,"sort"?: number,"tags"?: (string)[],"thumbnail": string,"title": string
                  }
                  Update: {
                    "duration"?: string | null,"id"?: string,"link"?: string | null,"section"?: string,"sort"?: number,"tags"?: (string)[],"thumbnail"?: string,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"count_nouns": {
                  Row: {
                    "emoji": string,"id": number,"many": string,"one": string,"two": string
                  }
                  ComputedFields: never
                  Insert: {
                    "emoji": string,"id": number,"many": string,"one": string,"two": string
                  }
                  Update: {
                    "emoji"?: string,"id"?: number,"many"?: string,"one"?: string,"two"?: string
                  }
                  Relationships: [
                    
                  ]
                },"fun_categories": {
                  Row: {
                    "icon": string | null,"image": string | null,"section": string,"slug": string,"sort": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "icon"?: string | null,"image"?: string | null,"section": string,"slug": string,"sort"?: number,"title": string
                  }
                  Update: {
                    "icon"?: string | null,"image"?: string | null,"section"?: string,"slug"?: string,"sort"?: number,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fun_categories_section_fkey"
      columns: ["section"]
isOneToOne: false
      referencedRelation: "fun_sections"
      referencedColumns: ["slug"]
    }
                  ]
                },"fun_episode_scenes": {
                  Row: {
                    "item_id": string,"number": number,"scenes": (string)[]
                  }
                  ComputedFields: never
                  Insert: {
                    "item_id": string,"number": number,"scenes": (string)[]
                  }
                  Update: {
                    "item_id"?: string,"number"?: number,"scenes"?: (string)[]
                  }
                  Relationships: [
                    {
      foreignKeyName: "fun_episode_scenes_item_id_number_fkey"
      columns: ["item_id","number"]
isOneToOne: true
      referencedRelation: "fun_episodes"
      referencedColumns: ["item_id","number"]
    }
                  ]
                },"fun_episodes": {
                  Row: {
                    "item_id": string,"number": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "item_id": string,"number": number,"title": string
                  }
                  Update: {
                    "item_id"?: string,"number"?: number,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fun_episodes_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "fun_items"
      referencedColumns: ["id"]
    }
                  ]
                },"fun_games": {
                  Row: {
                    "config": NonNullable<Json>,"item_id": string,"kind": string
                  }
                  ComputedFields: never
                  Insert: {
                    "config"?: NonNullable<Json>,"item_id": string,"kind": string
                  }
                  Update: {
                    "config"?: NonNullable<Json>,"item_id"?: string,"kind"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fun_games_item_id_fkey"
      columns: ["item_id"]
isOneToOne: true
      referencedRelation: "fun_items"
      referencedColumns: ["id"]
    }
                  ]
                },"fun_items": {
                  Row: {
                    "age_max": number,"age_min": number,"artist": string | null,"badge": string | null,"category": string,"featured": boolean,"free": boolean,"id": string,"image": string,"rating": number | null,"seconds": number,"section": string,"slug": string,"sort": number,"subtitle": string | null,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "age_max": number,"age_min": number,"artist"?: string | null,"badge"?: string | null,"category": string,"featured"?: boolean,"free"?: boolean,"id"?: string,"image": string,"rating"?: number | null,"seconds": number,"section": string,"slug": string,"sort"?: number,"subtitle"?: string | null,"title": string
                  }
                  Update: {
                    "age_max"?: number,"age_min"?: number,"artist"?: string | null,"badge"?: string | null,"category"?: string,"featured"?: boolean,"free"?: boolean,"id"?: string,"image"?: string,"rating"?: number | null,"seconds"?: number,"section"?: string,"slug"?: string,"sort"?: number,"subtitle"?: string | null,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fun_items_section_category_fkey"
      columns: ["section","category"]
isOneToOne: false
      referencedRelation: "fun_categories"
      referencedColumns: ["section","slug"]
    },{
      foreignKeyName: "fun_items_section_fkey"
      columns: ["section"]
isOneToOne: false
      referencedRelation: "fun_sections"
      referencedColumns: ["slug"]
    }
                  ]
                },"fun_media": {
                  Row: {
                    "item_id": string,"lyrics": NonNullable<Json>,"path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "item_id": string,"lyrics"?: NonNullable<Json>,"path": string
                  }
                  Update: {
                    "item_id"?: string,"lyrics"?: NonNullable<Json>,"path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fun_media_item_id_fkey"
      columns: ["item_id"]
isOneToOne: true
      referencedRelation: "fun_items"
      referencedColumns: ["id"]
    }
                  ]
                },"fun_sections": {
                  Row: {
                    "image": string,"promo": Json | null,"search_placeholder": string | null,"slug": string,"sort": number,"subtitle": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "image": string,"promo"?: Json | null,"search_placeholder"?: string | null,"slug": string,"sort"?: number,"subtitle": string,"title": string
                  }
                  Update: {
                    "image"?: string,"promo"?: Json | null,"search_placeholder"?: string | null,"slug"?: string,"sort"?: number,"subtitle"?: string,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"game_challenges": {
                  Row: {
                    "body": string,"goal": number,"id": string,"item_id": string,"reward": string,"title": string,"weekday": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"goal": number,"id"?: string,"item_id": string,"reward"?: string,"title": string,"weekday"?: number | null
                  }
                  Update: {
                    "body"?: string,"goal"?: number,"id"?: string,"item_id"?: string,"reward"?: string,"title"?: string,"weekday"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "game_challenges_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "fun_items"
      referencedColumns: ["id"]
    }
                  ]
                },"game_plays": {
                  Row: {
                    "child_id": string | null,"id": number,"item_id": string,"played_at": string,"stars": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "child_id"?: string | null,"id"?: never,"item_id": string,"played_at"?: string,"stars": number,"user_id"?: string
                  }
                  Update: {
                    "child_id"?: string | null,"id"?: never,"item_id"?: string,"played_at"?: string,"stars"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "game_plays_child_id_fkey"
      columns: ["child_id"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "game_plays_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "fun_items"
      referencedColumns: ["id"]
    }
                  ]
                },"legal_pages": {
                  Row: {
                    "intro": string,"sections": NonNullable<Json>,"slug": string,"title": string,"updated_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "intro": string,"sections"?: NonNullable<Json>,"slug": string,"title": string,"updated_on": string
                  }
                  Update: {
                    "intro"?: string,"sections"?: NonNullable<Json>,"slug"?: string,"title"?: string,"updated_on"?: string
                  }
                  Relationships: [
                    
                  ]
                },"lessons": {
                  Row: {
                    "access": string | null,"category_slug": string,"duration": string | null,"id": string,"link": string | null,"meta": (string)[],"sort": number,"thumb_has_ui": boolean,"thumbnail": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "access"?: string | null,"category_slug": string,"duration"?: string | null,"id": string,"link"?: string | null,"meta"?: (string)[],"sort"?: number,"thumb_has_ui"?: boolean,"thumbnail": string,"title": string
                  }
                  Update: {
                    "access"?: string | null,"category_slug"?: string,"duration"?: string | null,"id"?: string,"link"?: string | null,"meta"?: (string)[],"sort"?: number,"thumb_has_ui"?: boolean,"thumbnail"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lessons_category_slug_fkey"
      columns: ["category_slug"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["slug"]
    }
                  ]
                },"levels": {
                  Row: {
                    "icon": string,"min_stars": number,"rank": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "icon": string,"min_stars": number,"rank": number,"title": string
                  }
                  Update: {
                    "icon"?: string,"min_stars"?: number,"rank"?: number,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"outfits": {
                  Row: {
                    "child_id": string | null,"item_slug": string,"slot": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "child_id"?: string | null,"item_slug": string,"slot": string,"user_id": string
                  }
                  Update: {
                    "child_id"?: string | null,"item_slug"?: string,"slot"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "outfits_child_id_fkey"
      columns: ["child_id"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "outfits_item_slug_fkey"
      columns: ["item_slug"]
isOneToOne: false
      referencedRelation: "shop_items"
      referencedColumns: ["slug"]
    }
                  ]
                },"parent_settings": {
                  Row: {
                    "bedtime": string,"bedtime_on": boolean,"click_sounds": boolean,"hide_games_school": boolean,"pin_fails": number,"pin_for_parent": boolean,"pin_for_payment": boolean,"pin_hash": string | null,"pin_locked_until": string | null,"renew_alert": boolean,"time_alert": boolean,"updated_at": string,"user_id": string,"volume": number,"wake_time": string,"weekly_report": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "bedtime"?: string,"bedtime_on"?: boolean,"click_sounds"?: boolean,"hide_games_school"?: boolean,"pin_fails"?: number,"pin_for_parent"?: boolean,"pin_for_payment"?: boolean,"pin_hash"?: string | null,"pin_locked_until"?: string | null,"renew_alert"?: boolean,"time_alert"?: boolean,"updated_at"?: string,"user_id": string,"volume"?: number,"wake_time"?: string,"weekly_report"?: boolean
                  }
                  Update: {
                    "bedtime"?: string,"bedtime_on"?: boolean,"click_sounds"?: boolean,"hide_games_school"?: boolean,"pin_fails"?: number,"pin_for_parent"?: boolean,"pin_for_payment"?: boolean,"pin_hash"?: string | null,"pin_locked_until"?: string | null,"renew_alert"?: boolean,"time_alert"?: boolean,"updated_at"?: string,"user_id"?: string,"volume"?: number,"wake_time"?: string,"weekly_report"?: boolean
                  }
                  Relationships: [
                    
                  ]
                },"plans": {
                  Row: {
                    "badge": string | null,"currency": string,"equivalent": string | null,"full_title": string,"highlighted": boolean,"icon": string,"note": string | null,"period": string,"period_label": string,"price": number,"slug": string,"sort": number,"tagline": string | null,"title": string,"trial_days": number
                  }
                  ComputedFields: never
                  Insert: {
                    "badge"?: string | null,"currency"?: string,"equivalent"?: string | null,"full_title": string,"highlighted"?: boolean,"icon": string,"note"?: string | null,"period": string,"period_label": string,"price": number,"slug": string,"sort"?: number,"tagline"?: string | null,"title": string,"trial_days"?: number
                  }
                  Update: {
                    "badge"?: string | null,"currency"?: string,"equivalent"?: string | null,"full_title"?: string,"highlighted"?: boolean,"icon"?: string,"note"?: string | null,"period"?: string,"period_label"?: string,"price"?: number,"slug"?: string,"sort"?: number,"tagline"?: string | null,"title"?: string,"trial_days"?: number
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "account_type": string,"child_limit": number,"created_at": string,"id": string,"org_name": string,"parent_name": string,"phone": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "account_type"?: string,"child_limit"?: number,"created_at"?: string,"id": string,"org_name"?: string,"parent_name"?: string,"phone"?: string | null
                  }
                  Update: {
                    "account_type"?: string,"child_limit"?: number,"created_at"?: string,"id"?: string,"org_name"?: string,"parent_name"?: string,"phone"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"progress": {
                  Row: {
                    "activity": string,"child_id": string | null,"lesson_key": string,"stars": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "activity": string,"child_id"?: string | null,"lesson_key": string,"stars": number,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "activity"?: string,"child_id"?: string | null,"lesson_key"?: string,"stars"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "progress_child_id_fkey"
      columns: ["child_id"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id"]
    }
                  ]
                },"purchases": {
                  Row: {
                    "child_id": string | null,"created_at": string,"id": number,"item_slug": string,"price": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "child_id"?: string | null,"created_at"?: string,"id"?: never,"item_slug": string,"price": number,"user_id": string
                  }
                  Update: {
                    "child_id"?: string | null,"created_at"?: string,"id"?: never,"item_slug"?: string,"price"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "purchases_child_id_fkey"
      columns: ["child_id"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "purchases_item_slug_fkey"
      columns: ["item_slug"]
isOneToOne: false
      referencedRelation: "shop_items"
      referencedColumns: ["slug"]
    }
                  ]
                },"referral_codes": {
                  Row: {
                    "code": string,"created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"user_id": string
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"referral_settings": {
                  Row: {
                    "enabled": boolean,"friend_days": number,"id": number,"inviter_days": number,"max_rewards": number,"window_days": number
                  }
                  ComputedFields: never
                  Insert: {
                    "enabled"?: boolean,"friend_days"?: number,"id"?: number,"inviter_days"?: number,"max_rewards"?: number,"window_days"?: number
                  }
                  Update: {
                    "enabled"?: boolean,"friend_days"?: number,"id"?: number,"inviter_days"?: number,"max_rewards"?: number,"window_days"?: number
                  }
                  Relationships: [
                    
                  ]
                },"referrals": {
                  Row: {
                    "code": string,"created_at": string,"friend_days": number,"friend_id": string,"id": number,"inviter_days": number,"inviter_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"friend_days": number,"friend_id": string,"id"?: never,"inviter_days": number,"inviter_id"?: string | null
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"friend_days"?: number,"friend_id"?: string,"id"?: never,"inviter_days"?: number,"inviter_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"shop_items": {
                  Row: {
                    "active": boolean,"kind": string,"look": NonNullable<Json>,"price": number,"slug": string,"sort": number,"title": string,"item_slot": string | null
                  }
                  ComputedFields: "item_slot"
                  Insert: {
                    "active"?: boolean,"kind": string,"look"?: NonNullable<Json>,"price": number,"slug": string,"sort"?: number,"title": string
                  }
                  Update: {
                    "active"?: boolean,"kind"?: string,"look"?: NonNullable<Json>,"price"?: number,"slug"?: string,"sort"?: number,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"site_blocks": {
                  Row: {
                    "key": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "key": string,"value": NonNullable<Json>
                  }
                  Update: {
                    "key"?: string,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"stories": {
                  Row: {
                    "activity": NonNullable<Json>,"age_max": number,"age_min": number,"coloring_image": string | null,"compact": boolean,"free": boolean,"grp": string | null,"id": number,"image": string,"image_wide": string,"minutes": number,"prophet": string | null,"question": NonNullable<Json>,"slug": string,"sort": number,"subtitle": string | null,"summary": string,"title": string,"topic_id": number,"value": string
                  }
                  ComputedFields: never
                  Insert: {
                    "activity": NonNullable<Json>,"age_max": number,"age_min": number,"coloring_image"?: string | null,"compact"?: boolean,"free"?: boolean,"grp"?: string | null,"id"?: never,"image": string,"image_wide": string,"minutes": number,"prophet"?: string | null,"question": NonNullable<Json>,"slug": string,"sort"?: number,"subtitle"?: string | null,"summary": string,"title": string,"topic_id": number,"value": string
                  }
                  Update: {
                    "activity"?: NonNullable<Json>,"age_max"?: number,"age_min"?: number,"coloring_image"?: string | null,"compact"?: boolean,"free"?: boolean,"grp"?: string | null,"id"?: never,"image"?: string,"image_wide"?: string,"minutes"?: number,"prophet"?: string | null,"question"?: NonNullable<Json>,"slug"?: string,"sort"?: number,"subtitle"?: string | null,"summary"?: string,"title"?: string,"topic_id"?: number,"value"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "stories_topic_id_fkey"
      columns: ["topic_id"]
isOneToOne: false
      referencedRelation: "topics"
      referencedColumns: ["id"]
    }
                  ]
                },"story_scenes": {
                  Row: {
                    "scenes": (string)[],"story_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "scenes": (string)[],"story_id": number
                  }
                  Update: {
                    "scenes"?: (string)[],"story_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "story_scenes_story_id_fkey"
      columns: ["story_id"]
isOneToOne: true
      referencedRelation: "stories"
      referencedColumns: ["id"]
    }
                  ]
                },"streak_claims": {
                  Row: {
                    "child_id": string | null,"claimed_at": string,"days": number,"id": number,"stars": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "child_id"?: string | null,"claimed_at"?: string,"days": number,"id"?: never,"stars": number,"user_id": string
                  }
                  Update: {
                    "child_id"?: string | null,"claimed_at"?: string,"days"?: number,"id"?: never,"stars"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "streak_claims_child_id_fkey"
      columns: ["child_id"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id"]
    }
                  ]
                },"streak_milestones": {
                  Row: {
                    "days": number,"icon": string,"id": number,"stars": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "days": number,"icon"?: string,"id"?: never,"stars": number,"title": string
                  }
                  Update: {
                    "days"?: number,"icon"?: string,"id"?: never,"stars"?: number,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"subscriptions": {
                  Row: {
                    "cancel_at_period_end": boolean,"created_at": string,"current_period_end": string,"plan": string | null,"status": string,"user_id": string,"sub_state": string | null
                  }
                  ComputedFields: "sub_state"
                  Insert: {
                    "cancel_at_period_end"?: boolean,"created_at"?: string,"current_period_end": string,"plan"?: string | null,"status": string,"user_id": string
                  }
                  Update: {
                    "cancel_at_period_end"?: boolean,"created_at"?: string,"current_period_end"?: string,"plan"?: string | null,"status"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "subscriptions_plan_fkey"
      columns: ["plan"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["slug"]
    }
                  ]
                },"support_tickets": {
                  Row: {
                    "admin_note": string,"created_at": string,"email": string,"id": string,"message": string,"name": string,"status": string,"topic": string,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "admin_note"?: string,"created_at"?: string,"email": string,"id"?: string,"message": string,"name": string,"status"?: string,"topic": string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "admin_note"?: string,"created_at"?: string,"email"?: string,"id"?: string,"message"?: string,"name"?: string,"status"?: string,"topic"?: string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"topic_activities": {
                  Row: {
                    "art": string | null,"free": boolean,"id": number,"image": string | null,"slug": string,"sort": number,"title": string,"topic_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "art"?: string | null,"free"?: boolean,"id"?: never,"image"?: string | null,"slug": string,"sort"?: number,"title": string,"topic_id": number
                  }
                  Update: {
                    "art"?: string | null,"free"?: boolean,"id"?: never,"image"?: string | null,"slug"?: string,"sort"?: number,"title"?: string,"topic_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "topic_activities_topic_id_fkey"
      columns: ["topic_id"]
isOneToOne: false
      referencedRelation: "topics"
      referencedColumns: ["id"]
    }
                  ]
                },"topic_activity_content": {
                  Row: {
                    "activity_id": number,"config": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "activity_id": number,"config": NonNullable<Json>
                  }
                  Update: {
                    "activity_id"?: number,"config"?: NonNullable<Json>
                  }
                  Relationships: [
                    {
      foreignKeyName: "topic_activity_content_activity_id_fkey"
      columns: ["activity_id"]
isOneToOne: true
      referencedRelation: "topic_activities"
      referencedColumns: ["id"]
    }
                  ]
                },"topic_concepts": {
                  Row: {
                    "art": string | null,"caption": string | null,"id": number,"image": string | null,"say": string,"size": string,"sort": number,"title": string,"topic_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "art"?: string | null,"caption"?: string | null,"id"?: never,"image"?: string | null,"say": string,"size"?: string,"sort"?: number,"title": string,"topic_id": number
                  }
                  Update: {
                    "art"?: string | null,"caption"?: string | null,"id"?: never,"image"?: string | null,"say"?: string,"size"?: string,"sort"?: number,"title"?: string,"topic_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "topic_concepts_topic_id_fkey"
      columns: ["topic_id"]
isOneToOne: false
      referencedRelation: "topics"
      referencedColumns: ["id"]
    }
                  ]
                },"topic_items": {
                  Row: {
                    "char": string,"examples": NonNullable<Json>,"featured_desc": string,"featured_title": string,"id": number,"image": string | null,"lesson_subtitle": string,"lesson_title": string,"name": string,"say": string,"slug": string,"sort": number,"topic_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "char": string,"examples"?: NonNullable<Json>,"featured_desc": string,"featured_title": string,"id"?: never,"image"?: string | null,"lesson_subtitle": string,"lesson_title": string,"name": string,"say": string,"slug": string,"sort"?: number,"topic_id": number
                  }
                  Update: {
                    "char"?: string,"examples"?: NonNullable<Json>,"featured_desc"?: string,"featured_title"?: string,"id"?: never,"image"?: string | null,"lesson_subtitle"?: string,"lesson_title"?: string,"name"?: string,"say"?: string,"slug"?: string,"sort"?: number,"topic_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "topic_items_topic_id_fkey"
      columns: ["topic_id"]
isOneToOne: false
      referencedRelation: "topics"
      referencedColumns: ["id"]
    }
                  ]
                },"topic_words": {
                  Row: {
                    "color": string | null,"emoji": string | null,"grp": string | null,"id": number,"image": string | null,"meaning": string,"say": string | null,"slug": string,"sort": number,"speaker": string | null,"topic_id": number,"word": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string | null,"emoji"?: string | null,"grp"?: string | null,"id"?: never,"image"?: string | null,"meaning": string,"say"?: string | null,"slug": string,"sort"?: number,"speaker"?: string | null,"topic_id": number,"word": string
                  }
                  Update: {
                    "color"?: string | null,"emoji"?: string | null,"grp"?: string | null,"id"?: never,"image"?: string | null,"meaning"?: string,"say"?: string | null,"slug"?: string,"sort"?: number,"speaker"?: string | null,"topic_id"?: number,"word"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "topic_words_topic_id_fkey"
      columns: ["topic_id"]
isOneToOne: false
      referencedRelation: "topics"
      referencedColumns: ["id"]
    }
                  ]
                },"topics": {
                  Row: {
                    "category_slug": string,"choose_title": string | null,"decor": (string)[],"dir": string,"id": number,"image": string,"item_kind": string | null,"lang": string,"layout": string | null,"meta": string | null,"page_subtitle": string | null,"page_title": string | null,"reward_image": string | null,"search_placeholder": string | null,"slug": string,"sort": number,"story_filters": Json | null,"story_labels": Json | null,"story_view": string,"tagline": Json | null,"title": string,"vocab": Json | null
                  }
                  ComputedFields: never
                  Insert: {
                    "category_slug": string,"choose_title"?: string | null,"decor"?: (string)[],"dir"?: string,"id"?: never,"image": string,"item_kind"?: string | null,"lang"?: string,"layout"?: string | null,"meta"?: string | null,"page_subtitle"?: string | null,"page_title"?: string | null,"reward_image"?: string | null,"search_placeholder"?: string | null,"slug": string,"sort"?: number,"story_filters"?: Json | null,"story_labels"?: Json | null,"story_view"?: string,"tagline"?: Json | null,"title": string,"vocab"?: Json | null
                  }
                  Update: {
                    "category_slug"?: string,"choose_title"?: string | null,"decor"?: (string)[],"dir"?: string,"id"?: never,"image"?: string,"item_kind"?: string | null,"lang"?: string,"layout"?: string | null,"meta"?: string | null,"page_subtitle"?: string | null,"page_title"?: string | null,"reward_image"?: string | null,"search_placeholder"?: string | null,"slug"?: string,"sort"?: number,"story_filters"?: Json | null,"story_labels"?: Json | null,"story_view"?: string,"tagline"?: Json | null,"title"?: string,"vocab"?: Json | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "topics_category_slug_fkey"
      columns: ["category_slug"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["slug"]
    }
                  ]
                },"trial_claims": {
                  Row: {
                    "plan": string,"started_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "plan": string,"started_at"?: string,"user_id": string
                  }
                  Update: {
                    "plan"?: string,"started_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "trial_claims_plan_fkey"
      columns: ["plan"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["slug"]
    }
                  ]
                },"watch_history": {
                  Row: {
                    "child_id": string | null,"episode": number,"item_id": string,"scene": number,"total": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "child_id"?: string | null,"episode": number,"item_id": string,"scene": number,"total": number,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "child_id"?: string | null,"episode"?: number,"item_id"?: string,"scene"?: number,"total"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "watch_history_child_id_fkey"
      columns: ["child_id"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "watch_history_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "fun_items"
      referencedColumns: ["id"]
    }
                  ]
                },"worksheet_content": {
                  Row: {
                    "data": NonNullable<Json>,"worksheet_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "data"?: NonNullable<Json>,"worksheet_id": string
                  }
                  Update: {
                    "data"?: NonNullable<Json>,"worksheet_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "worksheet_content_worksheet_id_fkey"
      columns: ["worksheet_id"]
isOneToOne: true
      referencedRelation: "worksheets"
      referencedColumns: ["id"]
    }
                  ]
                },"worksheets": {
                  Row: {
                    "age_max": number,"age_min": number,"category": string,"color": string,"created_at": string,"emoji": string,"free": boolean,"id": string,"instructions": string,"kind": string,"slug": string,"sort": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "age_max"?: number,"age_min"?: number,"category": string,"color"?: string,"created_at"?: string,"emoji"?: string,"free"?: boolean,"id"?: string,"instructions"?: string,"kind": string,"slug": string,"sort"?: number,"title": string
                  }
                  Update: {
                    "age_max"?: number,"age_min"?: number,"category"?: string,"color"?: string,"created_at"?: string,"emoji"?: string,"free"?: boolean,"id"?: string,"instructions"?: string,"kind"?: string,"slug"?: string,"sort"?: number,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "add_assignment":
{ Args: { "p_class": string,"p_due"?: string,"p_image"?: string,"p_kind": string,"p_link": string,"p_note"?: string,"p_ref": string,"p_title": string }; Returns: string
                           },
"add_child":
{ Args: { "p_age": number,"p_avatar"?: string,"p_class"?: string,"p_color"?: string,"p_name": string }; Returns: {
              "avatar": string,
"birth_year": number,
"class_id": string | null,
"color": string,
"created_at": string,
"daily_minutes": number | null,
"id": string,
"name": string,
"parent_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "children"
        isOneToOne: true
        isSetofReturn: false
      } },
"add_class":
{ Args: { "p_age_label"?: string,"p_color"?: string,"p_icon"?: string,"p_name": string,"p_teacher"?: string }; Returns: {
              "age_label": string,
"color": string,
"created_at": string,
"icon": string,
"id": string,
"name": string,
"owner_id": string,
"teacher": string
            }
                          SetofOptions: {
        from: "*"
        to: "classes"
        isOneToOne: true
        isSetofReturn: false
      } },
"admin_delete_child":
{ Args: { "p_id": string }; Returns: undefined
                           },
"admin_delete_parent":
{ Args: { "p_id": string }; Returns: undefined
                           },
"admin_family_stats":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"admin_guard":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"admin_log_action":
{ Args: { "p_action": string,"p_key": string,"p_table": string }; Returns: undefined
                           },
"admin_media_usage":
{ Args: { "p_path": string }; Returns: {
              "row_key": string,"table_name": string
            }[]
                           },
"admin_parent":
{ Args: { "p_id": string }; Returns: Json
                           },
"admin_parents":
{ Args: { "p_limit"?: number,"p_offset"?: number,"p_q"?: string,"p_status"?: string,"p_type"?: string }; Returns: Json
                           },
"admin_recent_log":
{ Args: { "p_limit"?: number }; Returns: {
              "action": string,
"admin_email": string | null,
"admin_id": string | null,
"at": string,
"id": number,
"row_key": string | null,
"table_name": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "admin_log"
        isOneToOne: false
        isSetofReturn: true
      } },
"admin_referrals":
{ Args: { "p_limit"?: number }; Returns: Json
                           },
"admin_set_account":
{ Args: { "p_id": string,"p_limit": number,"p_org"?: string,"p_type": string }; Returns: undefined
                           },
"admin_set_admin":
{ Args: { "p_id": string,"p_on": boolean }; Returns: undefined
                           },
"admin_set_subscription":
{ Args: { "p_end": string,"p_id": string,"p_plan": string,"p_status": string }; Returns: undefined
                           },
"admin_stats":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"admin_update_child":
{ Args: { "p_id": string,"p_name": string }; Returns: undefined
                           },
"admin_update_parent":
{ Args: { "p_id": string,"p_name": string,"p_phone": string }; Returns: undefined
                           },
"ar_norm":
{ Args: { "t": string }; Returns: string
                           },
"buy_item":
{ Args: { "p_slug": string }; Returns: number
                           },
"check_pin":
{ Args: { "p_pin": string }; Returns: string
                           },
"child_report":
{ Args: { "p_child": string,"p_days"?: number }; Returns: Json
                           },
"claim_guest_progress":
{ Args: { "p_guest": string }; Returns: number
                           },
"claim_guest_rewards":
{ Args: { "p_guest": string }; Returns: undefined
                           },
"claim_referral":
{ Args: { "p_code": string }; Returns: number
                           },
"claim_streak":
{ Args: { "p_days": number }; Returns: number
                           },
"current_child":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"delete_my_account":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"equip_item":
{ Args: { "p_on"?: boolean,"p_slug": string }; Returns: undefined
                           },
"grant_free_days":
{ Args: { "p_days": number,"p_user": string }; Returns: undefined
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_subscriber":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"item_slot":
{ Args: { "i": Omit<Database["public"]['Tables']["shop_items"]['Row'], Database["public"]['Tables']["shop_items"]['ComputedFields']> }; Returns: string
                           },
"local_today":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"my_active_days":
{ Args: Record<PropertyKey, never>; Returns: string[]
                           },
"my_assignments":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"my_children":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"my_referral":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"my_rewards":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"my_settings":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"my_stars":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"record_game_play":
{ Args: { "p_item": string,"p_stars": number }; Returns: undefined
                           },
"referral_info":
{ Args: { "p_code": string }; Returns: Json
                           },
"reset_pin_with_password":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"save_progress":
{ Args: { "p_activity": string,"p_lesson_key": string,"p_stars": number }; Returns: undefined
                           },
"save_settings":
{ Args: { "p": Json }; Returns: undefined
                           },
"school_report":
{ Args: { "p_class"?: string,"p_days"?: number }; Returns: Json
                           },
"search_content":
{ Args: { "q": string }; Returns: {
              "emoji": string,"free": boolean,"image": string,"kind": string,"link": string,"subtitle": string,"title": string
            }[]
                           },
"set_cancel_at_period_end":
{ Args: { "p_cancel": boolean }; Returns: undefined
                           },
"set_pin":
{ Args: { "p_new": string,"p_old": string }; Returns: string
                           },
"start_trial":
{ Args: { "p_plan": string }; Returns: string
                           },
"streak_info":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"sub_state":
{ Args: { "s": Omit<Database["public"]['Tables']["subscriptions"]['Row'], Database["public"]['Tables']["subscriptions"]['ComputedFields']> }; Returns: string
                           },
"submit_ticket":
{ Args: { "p_email": string,"p_message": string,"p_name": string,"p_topic": string }; Returns: string
                           },
"today_challenge":
{ Args: Record<PropertyKey, never>; Returns: {
              "body": string,"goal": number,"item_id": string,"reward": string,"slug": string,"stars": number,"title": string
            }[]
                           },
"track_activity":
{ Args: { "p_category": string,"p_image": string,"p_kind": string,"p_open": boolean,"p_ref": string,"p_seconds": number,"p_title": string }; Returns: undefined
                           },
"wallet_stars":
{ Args: Record<PropertyKey, never>; Returns: number
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
