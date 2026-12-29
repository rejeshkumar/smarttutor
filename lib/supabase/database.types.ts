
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
            "audit_events": {
                  Row: {
                    "action": string,"actor_id": string | null,"created_at": string,"id": string,"metadata": NonNullable<Json>,"target_id": string | null,"target_type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"created_at"?: string,"id"?: string,"metadata"?: NonNullable<Json>,"target_id"?: string | null,"target_type": string
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"created_at"?: string,"id"?: string,"metadata"?: NonNullable<Json>,"target_id"?: string | null,"target_type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "audit_events_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"board_papers": {
                  Row: {
                    "created_at": string,"curriculum_version_id": string,"exam": string,"id": string,"paper_file_name": string,"paper_path": string,"read_at": string | null,"scheme_file_name": string | null,"scheme_path": string | null,"set_code": string,"uploaded_by": string | null,"year": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"curriculum_version_id": string,"exam"?: string,"id"?: string,"paper_file_name": string,"paper_path": string,"read_at"?: string | null,"scheme_file_name"?: string | null,"scheme_path"?: string | null,"set_code": string,"uploaded_by"?: string | null,"year": number
                  }
                  Update: {
                    "created_at"?: string,"curriculum_version_id"?: string,"exam"?: string,"id"?: string,"paper_file_name"?: string,"paper_path"?: string,"read_at"?: string | null,"scheme_file_name"?: string | null,"scheme_path"?: string | null,"set_code"?: string,"uploaded_by"?: string | null,"year"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "board_papers_curriculum_version_id_fkey"
      columns: ["curriculum_version_id"]
isOneToOne: false
      referencedRelation: "curriculum_versions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "board_papers_uploaded_by_fkey"
      columns: ["uploaded_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"board_questions": {
                  Row: {
                    "answer": string | null,"chapter_id": string | null,"content_status": Database["public"]['Enums']["content_status"],"created_at": string,"has_figure": boolean,"id": string,"kind": string,"marking_points": NonNullable<Json>,"marks": number,"options": NonNullable<Json>,"paper_id": string,"prompt": string,"question_number": string,"review_note": string | null,"section_id": string | null,"sequence": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answer"?: string | null,"chapter_id"?: string | null,"content_status"?: Database["public"]['Enums']["content_status"],"created_at"?: string,"has_figure"?: boolean,"id"?: string,"kind"?: string,"marking_points"?: NonNullable<Json>,"marks": number,"options"?: NonNullable<Json>,"paper_id": string,"prompt": string,"question_number": string,"review_note"?: string | null,"section_id"?: string | null,"sequence"?: number,"updated_at"?: string
                  }
                  Update: {
                    "answer"?: string | null,"chapter_id"?: string | null,"content_status"?: Database["public"]['Enums']["content_status"],"created_at"?: string,"has_figure"?: boolean,"id"?: string,"kind"?: string,"marking_points"?: NonNullable<Json>,"marks"?: number,"options"?: NonNullable<Json>,"paper_id"?: string,"prompt"?: string,"question_number"?: string,"review_note"?: string | null,"section_id"?: string | null,"sequence"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "board_questions_chapter_id_fkey"
      columns: ["chapter_id"]
isOneToOne: false
      referencedRelation: "chapters"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "board_questions_paper_id_fkey"
      columns: ["paper_id"]
isOneToOne: false
      referencedRelation: "board_papers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "board_questions_section_id_fkey"
      columns: ["section_id"]
isOneToOne: false
      referencedRelation: "sections"
      referencedColumns: ["id"]
    }
                  ]
                },"board_style_paper_keys": {
                  Row: {
                    "key": NonNullable<Json>,"paper_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "key": NonNullable<Json>,"paper_id": string
                  }
                  Update: {
                    "key"?: NonNullable<Json>,"paper_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "board_style_paper_keys_paper_id_fkey"
      columns: ["paper_id"]
isOneToOne: true
      referencedRelation: "board_style_papers"
      referencedColumns: ["id"]
    }
                  ]
                },"board_style_papers": {
                  Row: {
                    "answer_photos": NonNullable<Json>,"answers": NonNullable<Json>,"chapter_ids": (string)[],"created_at": string,"curriculum_version_id": string,"duration_minutes": number,"id": string,"level": string,"marked_at": string | null,"marking": Json | null,"mcq_score": number | null,"paper": NonNullable<Json>,"score": number | null,"set_by": string | null,"started_at": string | null,"student_id": string,"submitted_at": string | null,"title": string,"total_marks": number,"written_score": number | null,"board_style_paper_view": Json | null
                  }
                  ComputedFields: "board_style_paper_view"
                  Insert: {
                    "answer_photos"?: NonNullable<Json>,"answers"?: NonNullable<Json>,"chapter_ids": (string)[],"created_at"?: string,"curriculum_version_id": string,"duration_minutes": number,"id"?: string,"level"?: string,"marked_at"?: string | null,"marking"?: Json | null,"mcq_score"?: number | null,"paper": NonNullable<Json>,"score"?: number | null,"set_by"?: string | null,"started_at"?: string | null,"student_id": string,"submitted_at"?: string | null,"title": string,"total_marks": number,"written_score"?: number | null
                  }
                  Update: {
                    "answer_photos"?: NonNullable<Json>,"answers"?: NonNullable<Json>,"chapter_ids"?: (string)[],"created_at"?: string,"curriculum_version_id"?: string,"duration_minutes"?: number,"id"?: string,"level"?: string,"marked_at"?: string | null,"marking"?: Json | null,"mcq_score"?: number | null,"paper"?: NonNullable<Json>,"score"?: number | null,"set_by"?: string | null,"started_at"?: string | null,"student_id"?: string,"submitted_at"?: string | null,"title"?: string,"total_marks"?: number,"written_score"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "board_style_papers_curriculum_version_id_fkey"
      columns: ["curriculum_version_id"]
isOneToOne: false
      referencedRelation: "curriculum_versions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "board_style_papers_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"chapter_source_documents": {
                  Row: {
                    "chapter_id": string,"file_name": string,"size_bytes": number,"storage_path": string,"uploaded_at": string,"uploaded_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "chapter_id": string,"file_name": string,"size_bytes": number,"storage_path": string,"uploaded_at"?: string,"uploaded_by"?: string | null
                  }
                  Update: {
                    "chapter_id"?: string,"file_name"?: string,"size_bytes"?: number,"storage_path"?: string,"uploaded_at"?: string,"uploaded_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "chapter_source_documents_chapter_id_fkey"
      columns: ["chapter_id"]
isOneToOne: true
      referencedRelation: "chapters"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "chapter_source_documents_uploaded_by_fkey"
      columns: ["uploaded_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"chapter_summaries": {
                  Row: {
                    "chapter_id": string,"content_status": Database["public"]['Enums']["content_status"],"created_at": string,"sheet": NonNullable<Json>,"source": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "chapter_id": string,"content_status"?: Database["public"]['Enums']["content_status"],"created_at"?: string,"sheet": NonNullable<Json>,"source"?: string,"updated_at"?: string
                  }
                  Update: {
                    "chapter_id"?: string,"content_status"?: Database["public"]['Enums']["content_status"],"created_at"?: string,"sheet"?: NonNullable<Json>,"source"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "chapter_summaries_chapter_id_fkey"
      columns: ["chapter_id"]
isOneToOne: true
      referencedRelation: "chapters"
      referencedColumns: ["id"]
    }
                  ]
                },"chapters": {
                  Row: {
                    "chapter_number": number,"created_at": string,"curriculum_version_id": string,"id": string,"sequence": number,"slug": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "chapter_number": number,"created_at"?: string,"curriculum_version_id": string,"id"?: string,"sequence": number,"slug": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "chapter_number"?: number,"created_at"?: string,"curriculum_version_id"?: string,"id"?: string,"sequence"?: number,"slug"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "chapters_curriculum_version_id_fkey"
      columns: ["curriculum_version_id"]
isOneToOne: false
      referencedRelation: "curriculum_versions"
      referencedColumns: ["id"]
    }
                  ]
                },"consent_records": {
                  Row: {
                    "action": string,"actor_id": string | null,"created_at": string,"declared_adult_parent": boolean,"family_id": string,"id": string,"notice_version": string,"signed_name": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"created_at"?: string,"declared_adult_parent"?: boolean,"family_id": string,"id"?: string,"notice_version": string,"signed_name"?: string | null
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"created_at"?: string,"declared_adult_parent"?: boolean,"family_id"?: string,"id"?: string,"notice_version"?: string,"signed_name"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "consent_records_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "consent_records_family_id_fkey"
      columns: ["family_id"]
isOneToOne: false
      referencedRelation: "families"
      referencedColumns: ["id"]
    }
                  ]
                },"curriculum_versions": {
                  Row: {
                    "approved_by": string | null,"board": string,"created_at": string,"edition": string | null,"grade": string,"id": string,"published_at": string | null,"status": Database["public"]['Enums']["content_status"],"subject": string,"textbook": string,"updated_at": string,"version": string
                  }
                  ComputedFields: never
                  Insert: {
                    "approved_by"?: string | null,"board": string,"created_at"?: string,"edition"?: string | null,"grade": string,"id"?: string,"published_at"?: string | null,"status"?: Database["public"]['Enums']["content_status"],"subject": string,"textbook": string,"updated_at"?: string,"version": string
                  }
                  Update: {
                    "approved_by"?: string | null,"board"?: string,"created_at"?: string,"edition"?: string | null,"grade"?: string,"id"?: string,"published_at"?: string | null,"status"?: Database["public"]['Enums']["content_status"],"subject"?: string,"textbook"?: string,"updated_at"?: string,"version"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "curriculum_versions_approved_by_fkey"
      columns: ["approved_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"daily_challenge_answers": {
                  Row: {
                    "answered_at": string | null,"chosen_option": number | null,"correct": boolean | null,"day": string,"grade": string,"question_id": string,"seconds": number | null,"started_at": string,"student_id": string,"xp": number,"daily_challenge_view": Json | null
                  }
                  ComputedFields: "daily_challenge_view"
                  Insert: {
                    "answered_at"?: string | null,"chosen_option"?: number | null,"correct"?: boolean | null,"day": string,"grade": string,"question_id": string,"seconds"?: number | null,"started_at"?: string,"student_id": string,"xp"?: number
                  }
                  Update: {
                    "answered_at"?: string | null,"chosen_option"?: number | null,"correct"?: boolean | null,"day"?: string,"grade"?: string,"question_id"?: string,"seconds"?: number | null,"started_at"?: string,"student_id"?: string,"xp"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "daily_challenge_answers_question_id_fkey"
      columns: ["question_id"]
isOneToOne: false
      referencedRelation: "quiz_questions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "daily_challenge_answers_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"exam_attempts": {
                  Row: {
                    "answer_photos": NonNullable<Json>,"answers": NonNullable<Json>,"chapter_id": string,"duration_minutes": number,"id": string,"marked_at": string | null,"marking": Json | null,"mcq_ids": (string)[],"mcq_score": number | null,"score": number | null,"started_at": string,"student_id": string,"submitted_at": string | null,"total_marks": number,"written_ids": (string)[],"written_score": number | null,"exam_paper": Json | null
                  }
                  ComputedFields: "exam_paper"
                  Insert: {
                    "answer_photos"?: NonNullable<Json>,"answers"?: NonNullable<Json>,"chapter_id": string,"duration_minutes": number,"id"?: string,"marked_at"?: string | null,"marking"?: Json | null,"mcq_ids"?: (string)[],"mcq_score"?: number | null,"score"?: number | null,"started_at"?: string,"student_id": string,"submitted_at"?: string | null,"total_marks": number,"written_ids"?: (string)[],"written_score"?: number | null
                  }
                  Update: {
                    "answer_photos"?: NonNullable<Json>,"answers"?: NonNullable<Json>,"chapter_id"?: string,"duration_minutes"?: number,"id"?: string,"marked_at"?: string | null,"marking"?: Json | null,"mcq_ids"?: (string)[],"mcq_score"?: number | null,"score"?: number | null,"started_at"?: string,"student_id"?: string,"submitted_at"?: string | null,"total_marks"?: number,"written_ids"?: (string)[],"written_score"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "exam_attempts_chapter_id_fkey"
      columns: ["chapter_id"]
isOneToOne: false
      referencedRelation: "chapters"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "exam_attempts_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"exam_questions": {
                  Row: {
                    "chapter_id": string,"content_status": Database["public"]['Enums']["content_status"],"created_at": string,"id": string,"marking_points": NonNullable<Json>,"marks": number,"model_answer": string,"prompt": string,"review_note": string | null,"section_id": string | null,"source": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "chapter_id": string,"content_status"?: Database["public"]['Enums']["content_status"],"created_at"?: string,"id"?: string,"marking_points": NonNullable<Json>,"marks": number,"model_answer": string,"prompt": string,"review_note"?: string | null,"section_id"?: string | null,"source"?: string,"updated_at"?: string
                  }
                  Update: {
                    "chapter_id"?: string,"content_status"?: Database["public"]['Enums']["content_status"],"created_at"?: string,"id"?: string,"marking_points"?: NonNullable<Json>,"marks"?: number,"model_answer"?: string,"prompt"?: string,"review_note"?: string | null,"section_id"?: string | null,"source"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "exam_questions_chapter_id_fkey"
      columns: ["chapter_id"]
isOneToOne: false
      referencedRelation: "chapters"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "exam_questions_section_id_fkey"
      columns: ["section_id"]
isOneToOne: false
      referencedRelation: "sections"
      referencedColumns: ["id"]
    }
                  ]
                },"families": {
                  Row: {
                    "city": string | null,"consent_at": string | null,"consent_status": string,"consent_version": string | null,"created_at": string,"friends_mode": string,"id": string,"nudge_email": boolean,"owner_user_id": string,"place_asked_at": string | null,"plan": string,"updated_at": string,"weekly_email": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string | null,"consent_at"?: string | null,"consent_status"?: string,"consent_version"?: string | null,"created_at"?: string,"friends_mode"?: string,"id"?: string,"nudge_email"?: boolean,"owner_user_id": string,"place_asked_at"?: string | null,"plan"?: string,"updated_at"?: string,"weekly_email"?: boolean
                  }
                  Update: {
                    "city"?: string | null,"consent_at"?: string | null,"consent_status"?: string,"consent_version"?: string | null,"created_at"?: string,"friends_mode"?: string,"id"?: string,"nudge_email"?: boolean,"owner_user_id"?: string,"place_asked_at"?: string | null,"plan"?: string,"updated_at"?: string,"weekly_email"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "families_owner_user_id_fkey"
      columns: ["owner_user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"feature_access": {
                  Row: {
                    "feature": string,"free_allowance": number,"mode": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "feature": string,"free_allowance"?: number,"mode"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "feature"?: string,"free_allowance"?: number,"mode"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "feature_access_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"friend_cheers": {
                  Row: {
                    "cheer": string,"created_at": string,"day": string,"from_id": string,"to_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cheer": string,"created_at"?: string,"day": string,"from_id": string,"to_id": string
                  }
                  Update: {
                    "cheer"?: string,"created_at"?: string,"day"?: string,"from_id"?: string,"to_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "friend_cheers_from_id_fkey"
      columns: ["from_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "friend_cheers_to_id_fkey"
      columns: ["to_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"friendships": {
                  Row: {
                    "accepted_at": string | null,"addressee_id": string,"addressee_parent_ok": boolean,"created_at": string,"friend_ok": boolean,"id": string,"requester_id": string,"requester_parent_ok": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"addressee_id": string,"addressee_parent_ok"?: boolean,"created_at"?: string,"friend_ok"?: boolean,"id"?: string,"requester_id": string,"requester_parent_ok"?: boolean
                  }
                  Update: {
                    "accepted_at"?: string | null,"addressee_id"?: string,"addressee_parent_ok"?: boolean,"created_at"?: string,"friend_ok"?: boolean,"id"?: string,"requester_id"?: string,"requester_parent_ok"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "friendships_addressee_id_fkey"
      columns: ["addressee_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "friendships_requester_id_fkey"
      columns: ["requester_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"guess_papers": {
                  Row: {
                    "content": NonNullable<Json>,"created_at": string,"grade": string,"id": string,"number": number,"status": string,"subject": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content": NonNullable<Json>,"created_at"?: string,"grade": string,"id"?: string,"number": number,"status"?: string,"subject": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "content"?: NonNullable<Json>,"created_at"?: string,"grade"?: string,"id"?: string,"number"?: number,"status"?: string,"subject"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"learning_time_daily": {
                  Row: {
                    "day": string,"seconds": number,"student_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "day": string,"seconds"?: number,"student_id": string,"updated_at"?: string
                  }
                  Update: {
                    "day"?: string,"seconds"?: number,"student_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "learning_time_daily_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"lesson_pages": {
                  Row: {
                    "activity": string | null,"content_status": Database["public"]['Enums']["content_status"],"created_at": string,"formula": string | null,"id": string,"key_point": string | null,"key_terms": NonNullable<Json>,"kind": string,"practical_example": string | null,"printed_page_ref": string | null,"problem": Json | null,"reviewed_by": string | null,"section_id": string,"sequence": number,"source": string,"teaching_text": string,"title": string,"updated_at": string,"visual": Json | null
                  }
                  ComputedFields: never
                  Insert: {
                    "activity"?: string | null,"content_status"?: Database["public"]['Enums']["content_status"],"created_at"?: string,"formula"?: string | null,"id"?: string,"key_point"?: string | null,"key_terms"?: NonNullable<Json>,"kind"?: string,"practical_example"?: string | null,"printed_page_ref"?: string | null,"problem"?: Json | null,"reviewed_by"?: string | null,"section_id": string,"sequence": number,"source"?: string,"teaching_text": string,"title": string,"updated_at"?: string,"visual"?: Json | null
                  }
                  Update: {
                    "activity"?: string | null,"content_status"?: Database["public"]['Enums']["content_status"],"created_at"?: string,"formula"?: string | null,"id"?: string,"key_point"?: string | null,"key_terms"?: NonNullable<Json>,"kind"?: string,"practical_example"?: string | null,"printed_page_ref"?: string | null,"problem"?: Json | null,"reviewed_by"?: string | null,"section_id"?: string,"sequence"?: number,"source"?: string,"teaching_text"?: string,"title"?: string,"updated_at"?: string,"visual"?: Json | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "lesson_pages_reviewed_by_fkey"
      columns: ["reviewed_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lesson_pages_section_id_fkey"
      columns: ["section_id"]
isOneToOne: false
      referencedRelation: "sections"
      referencedColumns: ["id"]
    }
                  ]
                },"lesson_progress": {
                  Row: {
                    "active_seconds": number,"chapter_id": string,"completed_at": string | null,"completion_status": Database["public"]['Enums']["completion_status"],"created_at": string,"id": string,"last_position": NonNullable<Json>,"last_seen_at": string,"lesson_page_id": string,"section_id": string,"student_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active_seconds"?: number,"chapter_id": string,"completed_at"?: string | null,"completion_status"?: Database["public"]['Enums']["completion_status"],"created_at"?: string,"id"?: string,"last_position"?: NonNullable<Json>,"last_seen_at"?: string,"lesson_page_id": string,"section_id": string,"student_id": string,"updated_at"?: string
                  }
                  Update: {
                    "active_seconds"?: number,"chapter_id"?: string,"completed_at"?: string | null,"completion_status"?: Database["public"]['Enums']["completion_status"],"created_at"?: string,"id"?: string,"last_position"?: NonNullable<Json>,"last_seen_at"?: string,"lesson_page_id"?: string,"section_id"?: string,"student_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lesson_progress_chapter_id_fkey"
      columns: ["chapter_id"]
isOneToOne: false
      referencedRelation: "chapters"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lesson_progress_lesson_page_id_fkey"
      columns: ["lesson_page_id"]
isOneToOne: false
      referencedRelation: "lesson_pages"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lesson_progress_section_id_fkey"
      columns: ["section_id"]
isOneToOne: false
      referencedRelation: "sections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lesson_progress_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"lesson_questions": {
                  Row: {
                    "answer": string,"created_at": string,"id": string,"lesson_page_id": string,"on_topic": boolean,"question": string,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answer": string,"created_at"?: string,"id"?: string,"lesson_page_id": string,"on_topic"?: boolean,"question": string,"student_id": string
                  }
                  Update: {
                    "answer"?: string,"created_at"?: string,"id"?: string,"lesson_page_id"?: string,"on_topic"?: boolean,"question"?: string,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lesson_questions_lesson_page_id_fkey"
      columns: ["lesson_page_id"]
isOneToOne: false
      referencedRelation: "lesson_pages"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lesson_questions_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"parent_pins": {
                  Row: {
                    "locked_until": string | null,"pin_hash": string | null,"tries": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "locked_until"?: string | null,"pin_hash"?: string | null,"tries"?: number,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "locked_until"?: string | null,"pin_hash"?: string | null,"tries"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "parent_pins_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"parent_unlocks": {
                  Row: {
                    "expires_at": string,"token_hash": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "expires_at": string,"token_hash": string,"user_id": string
                  }
                  Update: {
                    "expires_at"?: string,"token_hash"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "parent_unlocks_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"display_name": string,"id": string,"locale": string,"role": Database["public"]['Enums']["app_role"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_name": string,"id": string,"locale"?: string,"role"?: Database["public"]['Enums']["app_role"],"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"display_name"?: string,"id"?: string,"locale"?: string,"role"?: Database["public"]['Enums']["app_role"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"quiz_attempts": {
                  Row: {
                    "answers": NonNullable<Json>,"chapter_id": string,"completed_at": string | null,"created_at": string,"id": string,"passed": boolean | null,"question_ids": (string)[],"score": number | null,"section_id": string,"student_id": string,"total": number
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"chapter_id": string,"completed_at"?: string | null,"created_at"?: string,"id"?: string,"passed"?: boolean | null,"question_ids": (string)[],"score"?: number | null,"section_id": string,"student_id": string,"total": number
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"chapter_id"?: string,"completed_at"?: string | null,"created_at"?: string,"id"?: string,"passed"?: boolean | null,"question_ids"?: (string)[],"score"?: number | null,"section_id"?: string,"student_id"?: string,"total"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "quiz_attempts_chapter_id_fkey"
      columns: ["chapter_id"]
isOneToOne: false
      referencedRelation: "chapters"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quiz_attempts_section_id_fkey"
      columns: ["section_id"]
isOneToOne: false
      referencedRelation: "sections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quiz_attempts_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"quiz_questions": {
                  Row: {
                    "chapter_id": string,"content_status": Database["public"]['Enums']["content_status"],"correct_option": number,"created_at": string,"difficulty": string | null,"explanation": string | null,"id": string,"options": NonNullable<Json>,"prompt": string,"question_type": string,"section_id": string | null,"sequence": number,"source": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "chapter_id": string,"content_status"?: Database["public"]['Enums']["content_status"],"correct_option": number,"created_at"?: string,"difficulty"?: string | null,"explanation"?: string | null,"id"?: string,"options": NonNullable<Json>,"prompt": string,"question_type"?: string,"section_id"?: string | null,"sequence": number,"source"?: string,"updated_at"?: string
                  }
                  Update: {
                    "chapter_id"?: string,"content_status"?: Database["public"]['Enums']["content_status"],"correct_option"?: number,"created_at"?: string,"difficulty"?: string | null,"explanation"?: string | null,"id"?: string,"options"?: NonNullable<Json>,"prompt"?: string,"question_type"?: string,"section_id"?: string | null,"sequence"?: number,"source"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "quiz_questions_chapter_id_fkey"
      columns: ["chapter_id"]
isOneToOne: false
      referencedRelation: "chapters"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quiz_questions_section_id_fkey"
      columns: ["section_id"]
isOneToOne: false
      referencedRelation: "sections"
      referencedColumns: ["id"]
    }
                  ]
                },"revision_answers": {
                  Row: {
                    "answered_at": string,"card_key": string,"chosen_option": number | null,"correct": boolean,"day": string,"id": number,"kind": string,"lesson_page_id": string | null,"question_id": string | null,"student_id": string,"xp": number
                  }
                  ComputedFields: never
                  Insert: {
                    "answered_at"?: string,"card_key": string,"chosen_option"?: number | null,"correct": boolean,"day": string,"id"?: never,"kind": string,"lesson_page_id"?: string | null,"question_id"?: string | null,"student_id": string,"xp"?: number
                  }
                  Update: {
                    "answered_at"?: string,"card_key"?: string,"chosen_option"?: number | null,"correct"?: boolean,"day"?: string,"id"?: never,"kind"?: string,"lesson_page_id"?: string | null,"question_id"?: string | null,"student_id"?: string,"xp"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "revision_answers_lesson_page_id_fkey"
      columns: ["lesson_page_id"]
isOneToOne: false
      referencedRelation: "lesson_pages"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "revision_answers_question_id_fkey"
      columns: ["question_id"]
isOneToOne: false
      referencedRelation: "quiz_questions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "revision_answers_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"sections": {
                  Row: {
                    "chapter_id": string,"created_at": string,"id": string,"section_code": string,"sequence": number,"source_page_end": number | null,"source_page_start": number | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "chapter_id": string,"created_at"?: string,"id"?: string,"section_code": string,"sequence": number,"source_page_end"?: number | null,"source_page_start"?: number | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "chapter_id"?: string,"created_at"?: string,"id"?: string,"section_code"?: string,"sequence"?: number,"source_page_end"?: number | null,"source_page_start"?: number | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "sections_chapter_id_fkey"
      columns: ["chapter_id"]
isOneToOne: false
      referencedRelation: "chapters"
      referencedColumns: ["id"]
    }
                  ]
                },"sign_in_events": {
                  Row: {
                    "city": string | null,"country": string | null,"created_at": string,"id": number,"region": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string | null,"country"?: string | null,"created_at"?: string,"id"?: never,"region"?: string | null,"user_id": string
                  }
                  Update: {
                    "city"?: string | null,"country"?: string | null,"created_at"?: string,"id"?: never,"region"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"squad_members": {
                  Row: {
                    "invited_at": string,"invited_by": string | null,"joined_at": string | null,"squad_id": string,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "invited_at"?: string,"invited_by"?: string | null,"joined_at"?: string | null,"squad_id": string,"student_id": string
                  }
                  Update: {
                    "invited_at"?: string,"invited_by"?: string | null,"joined_at"?: string | null,"squad_id"?: string,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "squad_members_invited_by_fkey"
      columns: ["invited_by"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "squad_members_squad_id_fkey"
      columns: ["squad_id"]
isOneToOne: false
      referencedRelation: "squads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "squad_members_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"squads": {
                  Row: {
                    "created_at": string,"created_by": string | null,"goal_days": number,"id": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"goal_days"?: number,"id"?: string,"name": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"goal_days"?: number,"id"?: string,"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "squads_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"student_badges": {
                  Row: {
                    "badge": string,"earned_at": string,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "badge": string,"earned_at"?: string,"student_id": string
                  }
                  Update: {
                    "badge"?: string,"earned_at"?: string,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "student_badges_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"student_exam_dates": {
                  Row: {
                    "curriculum_version_id": string,"exam_date": string,"student_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "curriculum_version_id": string,"exam_date": string,"student_id": string,"updated_at"?: string
                  }
                  Update: {
                    "curriculum_version_id"?: string,"exam_date"?: string,"student_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "student_exam_dates_curriculum_version_id_fkey"
      columns: ["curriculum_version_id"]
isOneToOne: false
      referencedRelation: "curriculum_versions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "student_exam_dates_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"student_friend_codes": {
                  Row: {
                    "code": string,"created_at": string,"student_id": string,"tries": number,"tries_day": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"student_id": string,"tries"?: number,"tries_day"?: string | null
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"student_id"?: string,"tries"?: number,"tries_day"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "student_friend_codes_student_id_fkey"
      columns: ["student_id"]
isOneToOne: true
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"student_guardians": {
                  Row: {
                    "created_at": string,"guardian_profile_id": string,"permissions": NonNullable<Json>,"relationship": string,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"guardian_profile_id": string,"permissions"?: NonNullable<Json>,"relationship"?: string,"student_id": string
                  }
                  Update: {
                    "created_at"?: string,"guardian_profile_id"?: string,"permissions"?: NonNullable<Json>,"relationship"?: string,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "student_guardians_guardian_profile_id_fkey"
      columns: ["guardian_profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "student_guardians_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"student_motivation": {
                  Row: {
                    "avatar": string | null,"seen_at": string,"seen_level": number,"student_id": string,"theme": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar"?: string | null,"seen_at"?: string,"seen_level"?: number,"student_id": string,"theme"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "avatar"?: string | null,"seen_at"?: string,"seen_level"?: number,"student_id"?: string,"theme"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "student_motivation_student_id_fkey"
      columns: ["student_id"]
isOneToOne: true
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"student_nudges": {
                  Row: {
                    "created_at": string,"email_parent": boolean,"email_status": string,"id": string,"in_app": boolean,"message": string,"reason": string,"sent_by": string | null,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email_parent": boolean,"email_status"?: string,"id"?: string,"in_app": boolean,"message": string,"reason": string,"sent_by"?: string | null,"student_id": string
                  }
                  Update: {
                    "created_at"?: string,"email_parent"?: boolean,"email_status"?: string,"id"?: string,"in_app"?: boolean,"message"?: string,"reason"?: string,"sent_by"?: string | null,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "student_nudges_sent_by_fkey"
      columns: ["sent_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "student_nudges_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"students": {
                  Row: {
                    "auth_user_id": string | null,"board": string,"created_at": string,"display_name": string,"family_id": string,"grade_level": string,"id": string,"learning_preferences": NonNullable<Json>,"login_username": string | null,"preferred_language": string,"school": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "auth_user_id"?: string | null,"board"?: string,"created_at"?: string,"display_name": string,"family_id": string,"grade_level": string,"id"?: string,"learning_preferences"?: NonNullable<Json>,"login_username"?: string | null,"preferred_language"?: string,"school"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "auth_user_id"?: string | null,"board"?: string,"created_at"?: string,"display_name"?: string,"family_id"?: string,"grade_level"?: string,"id"?: string,"learning_preferences"?: NonNullable<Json>,"login_username"?: string | null,"preferred_language"?: string,"school"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "students_auth_user_id_fkey"
      columns: ["auth_user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "students_family_id_fkey"
      columns: ["family_id"]
isOneToOne: false
      referencedRelation: "families"
      referencedColumns: ["id"]
    }
                  ]
                },"teacher_student_assignments": {
                  Row: {
                    "assigned_by": string | null,"created_at": string,"student_id": string,"teacher_profile_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_by"?: string | null,"created_at"?: string,"student_id": string,"teacher_profile_id": string
                  }
                  Update: {
                    "assigned_by"?: string | null,"created_at"?: string,"student_id"?: string,"teacher_profile_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "teacher_student_assignments_assigned_by_fkey"
      columns: ["assigned_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "teacher_student_assignments_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "teacher_student_assignments_teacher_profile_id_fkey"
      columns: ["teacher_profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "active_days_between":
{ Args: { "p_from": string,"p_student_id": string,"p_to": string }; Returns: number
                           },
"add_friend_by_code":
{ Args: { "p_code": string,"p_student_id": string }; Returns: Json
                           },
"add_learning_time":
{ Args: { "p_lesson_page_id": string,"p_seconds": number,"p_student_id": string }; Returns: boolean
                           },
"admin_student_activity":
{ Args: Record<PropertyKey, never>; Returns: {
              "chapter_number": number,"chapter_title": string,"consent_status": string,"display_name": string,"first_seen_at": string,"grade_level": string,"has_own_login": boolean,"joined_at": string,"last_completed_at": string,"last_nudge_at": string,"last_seen_at": string,"nudge_email": boolean,"student_id": string,"week_seconds": number
            }[]
                           },
"admin_usage":
{ Args: { "p_days"?: number }; Returns: Json
                           },
"admin_usage_places":
{ Args: { "p_days"?: number }; Returns: Json
                           },
"answer_daily_challenge":
{ Args: { "p_option": number,"p_student_id": string }; Returns: Json
                           },
"answer_friend_request":
{ Args: { "p_accept": boolean,"p_friendship_id": string,"p_student_id": string }; Returns: Json
                           },
"answer_revision_card":
{ Args: { "p_card_key": string,"p_kind": string,"p_knew"?: boolean,"p_option"?: number,"p_student_id": string }; Returns: Json
                           },
"answer_section_quiz":
{ Args: { "p_attempt_id": string,"p_option": number,"p_question_id": string }; Returns: Json
                           },
"answer_squad_invite":
{ Args: { "p_accept": boolean,"p_squad_id": string,"p_student_id": string }; Returns: Json
                           },
"are_friends":
{ Args: { "p_a": string,"p_b": string }; Returns: boolean
                           },
"best_spelling":
{ Args: { "p_names": (string)[] }; Returns: string
                           },
"board_ready_facts":
{ Args: { "p_student_id": string }; Returns: {
              "board_marks": number,"board_papers": number,"chapter_id": string,"quiz_sections": number,"test_ready": boolean
            }[]
                           },
"board_style_clean_answers":
{ Args: { "p": Omit<Database["public"]['Tables']["board_style_papers"]['Row'], Database["public"]['Tables']["board_style_papers"]['ComputedFields']>,"p_answers": Json }; Returns: Json
                           },
"board_style_paper_key":
{ Args: { "p_paper_id": string }; Returns: Json
                           },
"board_style_paper_view":
{ Args: { "p": Omit<Database["public"]['Tables']["board_style_papers"]['Row'], Database["public"]['Tables']["board_style_papers"]['ComputedFields']> }; Returns: Json
                           },
"can_create_learner_login":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"can_preview_version":
{ Args: { "p_version_id": string }; Returns: boolean
                           },
"can_read_student":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"can_write_progress":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"chapter_board_questions":
{ Args: { "p_chapter_id": string }; Returns: {
              "answer": string,"exam": string,"has_figure": boolean,"id": string,"kind": string,"marking_points": Json,"marks": number,"options": Json,"prompt": string,"question_number": string,"section_id": string,"set_code": string,"year": number
            }[]
                           },
"chapter_exam_info":
{ Args: { "p_chapter_id": string }; Returns: Json
                           },
"chapter_exam_mcq_pool":
{ Args: { "p_chapter_id": string }; Returns: {
              "chapter_id": string,
"content_status": Database["public"]['Enums']["content_status"],
"correct_option": number,
"created_at": string,
"difficulty": string | null,
"explanation": string | null,
"id": string,
"options": NonNullable<Json>,
"prompt": string,
"question_type": string,
"section_id": string | null,
"sequence": number,
"source": string,
"updated_at": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "quiz_questions"
        isOneToOne: false
        isSetofReturn: true
      } },
"chapter_exam_written_pool":
{ Args: { "p_chapter_id": string }; Returns: {
              "chapter_id": string,
"content_status": Database["public"]['Enums']["content_status"],
"created_at": string,
"id": string,
"marking_points": NonNullable<Json>,
"marks": number,
"model_answer": string,
"prompt": string,
"review_note": string | null,
"section_id": string | null,
"source": string,
"updated_at": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "exam_questions"
        isOneToOne: false
        isSetofReturn: true
      } },
"chapter_quiz_status":
{ Args: { "p_chapter_id": string,"p_student_id": string }; Returns: {
              "attempts": number,"best_score": number,"passed": boolean,"question_count": number,"section_id": string
            }[]
                           },
"create_squad":
{ Args: { "p_goal_days": number,"p_name": string,"p_student_id": string }; Returns: Json
                           },
"create_student":
{ Args: { "p_display_name": string,"p_grade_level": string }; Returns: string
                           },
"current_app_role":
{ Args: Record<PropertyKey, never>; Returns: Database["public"]['Enums']["app_role"]
                           },
"daily_challenge_question":
{ Args: { "p_day": string,"p_grade": string }; Returns: string
                           },
"daily_challenge_status":
{ Args: { "p_student_id": string }; Returns: Json
                           },
"daily_challenge_view":
{ Args: { "p_row": Omit<Database["public"]['Tables']["daily_challenge_answers"]['Row'], Database["public"]['Tables']["daily_challenge_answers"]['ComputedFields']> }; Returns: Json
                           },
"exam_answer_key":
{ Args: { "p_attempt_id": string }; Returns: Json
                           },
"exam_blueprint":
{ Args: Record<PropertyKey, never>; Returns: {
              "marks": number,"wanted": number
            }[]
                           },
"exam_clean_answers":
{ Args: { "p_answers": Json,"p_attempt": Omit<Database["public"]['Tables']["exam_attempts"]['Row'], Database["public"]['Tables']["exam_attempts"]['ComputedFields']> }; Returns: Json
                           },
"exam_paper":
{ Args: { "p_attempt": Omit<Database["public"]['Tables']["exam_attempts"]['Row'], Database["public"]['Tables']["exam_attempts"]['ComputedFields']> }; Returns: Json
                           },
"family_consent_granted":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"first_name":
{ Args: { "p_name": string }; Returns: string
                           },
"friend_ids":
{ Args: { "p_student_id": string }; Returns: {
              "friend_id": string,"friendship_id": string
            }[]
                           },
"friends_home":
{ Args: { "p_student_id": string }; Returns: Json
                           },
"give_family_consent":
{ Args: { "p_declared_adult_parent": boolean,"p_notice_version": string,"p_signed_name": string }; Returns: undefined
                           },
"has_role":
{ Args: { "roles": (Database["public"]['Enums']["app_role"])[] }; Returns: boolean
                           },
"import_chapter_draft":
{ Args: { "p_chapter_id": string,"p_draft": Json }; Returns: Json
                           },
"india_today":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"invite_to_squad":
{ Args: { "p_friend_id": string,"p_squad_id": string,"p_student_id": string }; Returns: Json
                           },
"is_assigned_teacher":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"is_family_owner_of":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"is_guardian_of":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"is_guardian_of_login":
{ Args: { "p_auth_user_id": string }; Returns: boolean
                           },
"is_published_version":
{ Args: { "p_version_id": string }; Returns: boolean
                           },
"is_service_role":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_student_self":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"league_points":
{ Args: { "p_student_id": string,"p_week": string }; Returns: {
              "active_days": number,"points": number,"xp": number
            }[]
                           },
"leave_squad":
{ Args: { "p_squad_id": string,"p_student_id": string }; Returns: boolean
                           },
"level_for_xp":
{ Args: { "p_xp": number }; Returns: number
                           },
"link_learner_login":
{ Args: { "p_auth_user_id": string,"p_created_by": string,"p_student_id": string,"p_username": string }; Returns: undefined
                           },
"lock_parent":
{ Args: { "p_token": string }; Returns: undefined
                           },
"look_unlock_level":
{ Args: { "p_key": string,"p_kind": string }; Returns: number
                           },
"mark_motivation_seen":
{ Args: { "p_level": number,"p_student_id": string }; Returns: undefined
                           },
"motivation_summary":
{ Args: { "p_student_id": string }; Returns: Json
                           },
"new_friend_code":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"next_revision_cards":
{ Args: { "p_chapter_id"?: string,"p_limit"?: number,"p_skip"?: (string)[],"p_student_id": string }; Returns: Json
                           },
"note_sign_in_place":
{ Args: { "p_city": string,"p_country": string,"p_region": string }; Returns: undefined
                           },
"open_board_style_paper":
{ Args: { "p_paper_id": string }; Returns: Json
                           },
"parent_approve_friend":
{ Args: { "p_friendship_id": string }; Returns: boolean
                           },
"parent_friends":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"parent_gate":
{ Args: { "p_token"?: string }; Returns: Json
                           },
"parent_pin_miss":
{ Args: { "p_status": string }; Returns: Json
                           },
"parent_pin_open":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"parent_pin_row":
{ Args: Record<PropertyKey, never>; Returns: {
              "locked_until": string | null,
"pin_hash": string | null,
"tries": number,
"updated_at": string,
"user_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "parent_pins"
        isOneToOne: true
        isSetofReturn: false
      } },
"place_key":
{ Args: { "p": string }; Returns: string
                           },
"quiz_pass_mark":
{ Args: { "p_total": number }; Returns: number
                           },
"record_student_nudge":
{ Args: { "p_email_parent": boolean,"p_in_app": boolean,"p_message": string,"p_reason": string,"p_student_id": string }; Returns: string
                           },
"remove_friend":
{ Args: { "p_friendship_id": string }; Returns: boolean
                           },
"renew_friend_code":
{ Args: { "p_student_id": string }; Returns: string
                           },
"revision_chapters":
{ Args: { "p_chapter_id": string,"p_student_id": string }; Returns: {
              "chapter_id": string
            }[]
                           },
"revision_terms":
{ Args: { "p_chapter_ids": (string)[] }; Returns: {
              "card_key": string,"chapter_id": string,"lesson_page_id": string,"meaning": string,"term": string
            }[]
                           },
"revision_today":
{ Args: { "p_student_id": string }; Returns: Json
                           },
"save_board_style_answers":
{ Args: { "p_answers": Json,"p_paper_id": string }; Returns: boolean
                           },
"save_exam_answers":
{ Args: { "p_answers": Json,"p_attempt_id": string }; Returns: boolean
                           },
"section_quiz_pool":
{ Args: { "p_section_id": string }; Returns: {
              "chapter_id": string,
"content_status": Database["public"]['Enums']["content_status"],
"correct_option": number,
"created_at": string,
"difficulty": string | null,
"explanation": string | null,
"id": string,
"options": NonNullable<Json>,
"prompt": string,
"question_type": string,
"section_id": string | null,
"sequence": number,
"source": string,
"updated_at": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "quiz_questions"
        isOneToOne: false
        isSetofReturn: true
      } },
"send_cheer":
{ Args: { "p_cheer": string,"p_friend_id": string,"p_student_id": string }; Returns: boolean
                           },
"set_exam_date":
{ Args: { "p_curriculum_version_id": string,"p_exam_date": string,"p_student_id": string }; Returns: undefined
                           },
"set_family_places":
{ Args: { "p_city"?: string,"p_schools"?: Json }; Returns: undefined
                           },
"set_friends_mode":
{ Args: { "p_mode": string }; Returns: Json
                           },
"set_parent_pin":
{ Args: { "p_password": string,"p_pin": string }; Returns: Json
                           },
"set_student_look":
{ Args: { "p_avatar": string,"p_student_id": string,"p_theme": string }; Returns: Json
                           },
"skip_family_places":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"social_on":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"squad_name_ok":
{ Args: { "p_name": string }; Returns: boolean
                           },
"squad_streak":
{ Args: { "p_squad_id": string }; Returns: number
                           },
"start_chapter_exam":
{ Args: { "p_chapter_id": string,"p_student_id": string }; Returns: Json
                           },
"start_daily_challenge":
{ Args: { "p_student_id": string }; Returns: Json
                           },
"start_section_quiz":
{ Args: { "p_section_id": string,"p_student_id": string }; Returns: Json
                           },
"student_xp_events":
{ Args: { "p_student_id": string }; Returns: {
              "at": string,"kind": string,"xp": number
            }[]
                           },
"submit_board_style_paper":
{ Args: { "p_answers": Json,"p_paper_id": string }; Returns: Json
                           },
"submit_chapter_exam":
{ Args: { "p_answers": Json,"p_attempt_id": string }; Returns: Json
                           },
"unlock_parent":
{ Args: { "p_pin": string }; Returns: Json
                           },
"week_start":
{ Args: { "p_day": string }; Returns: string
                           },
"withdraw_family_consent":
{ Args: Record<PropertyKey, never>; Returns: (string)[]
                           }
          }
          Enums: {
            "app_role": "guardian"|"student"|"teacher"|"content_author"|"curriculum_approver"|"admin","completion_status": "in_progress"|"completed","content_status": "draft"|"review"|"published"|"retired"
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
            "app_role": ["guardian", "student", "teacher", "content_author", "curriculum_approver", "admin"],"completion_status": ["in_progress", "completed"],"content_status": ["draft", "review", "published", "retired"]
          }
        }
} as const
