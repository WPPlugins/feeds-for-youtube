<?php
if ( ! defined( 'ABSPATH' ) ) {
	die( '-1' );
}

class SBY_WP_Post
{
	private $youtube_api_data;

	private $feed_id;

	private $wp_post_id;

	public function __construct( $json_or_array, $feed_id ) {
		$this->youtube_api_data = $json_or_array;
		$this->feed_id = $feed_id;
	}

	public function update_post() {
		if ( ! $this->get_wp_post_id() ) {
			$postarr = array(
				'post_title' => SBY_Parse::get_video_title( $this->youtube_api_data ),
				'post_content' => $this->get_post_content(),
				'post_type' => SBY_CPT,
				'post_date' => date( 'Y-m-d H:i:s', SBY_Parse::get_timestamp( $this->youtube_api_data ) + sby_get_utc_offset() ),
				'post_date_gmt' => date( 'Y-m-d H:i:s', SBY_Parse::get_timestamp( $this->youtube_api_data ) ),
				'post_status' => 'draft'
			);
			$wp_post_id = wp_insert_post( $postarr );

			if ( (int)$wp_post_id > 0 ) {
				$this->wp_post_id = $wp_post_id;

				$success = $this->update_meta();
			}
		}

	}

	public function update_meta() {
		if ( ! isset( $this->wp_post_id ) ) {
			return false;
		}

		$prefix = 'sby_';

		update_post_meta( $this->wp_post_id, $prefix . 'video_id', SBY_Parse::get_video_id( $this->youtube_api_data ) );
		update_post_meta( $this->wp_post_id, $prefix . 'feed_id', sby_strip_after_hash( $this->feed_id ) );
		update_post_meta( $this->wp_post_id, $prefix . 'channel_id', SBY_Parse::get_channel_id( $this->youtube_api_data ) );
		update_post_meta( $this->wp_post_id, $prefix . 'channel_title', SBY_Parse::get_channel_title( $this->youtube_api_data ) );
		update_post_meta( $this->wp_post_id, $prefix . 'last_updated', date( 'Y-m-d H:i:s' ) );
		update_post_meta( $this->wp_post_id, $prefix . 'thumbnails', SBY_Parse::get_media_src_set( $this->youtube_api_data ) );
		update_post_meta( $this->wp_post_id, $prefix . 'youtube_publish_date', date( 'Y-m-d H:i:s', SBY_Parse::get_timestamp( $this->youtube_api_data ) ) );

		$post_array = $this->youtube_api_data;
		array_walk_recursive( $post_array, 'sby_replace_double_quotes' );
		update_post_meta( $this->wp_post_id, $prefix . 'json', wp_json_encode( $post_array ) );

		return true;
	}

	public static function maybe_get_channel_id_for_channel_title( $title ) {
		global $wpdb;

		$channel_id = $wpdb->get_col( $wpdb->prepare( "
        SELECT Max(CASE 
			WHEN m.meta_key = 'sby_channel_id' THEN m.meta_value 
			ELSE NULL 
			END) AS sby_channel_id
        FROM $wpdb->postmeta as m
        WHERE m.post_id IN (SELECT m2.post_id FROM $wpdb->postmeta as m2 WHERE m2.meta_key = 'sby_channel_title' AND m2.meta_value = %s )
        GROUP BY m.post_id
        LIMIT 1", $title ) );

		if ( isset( $channel_id[0] ) ) {
			return $channel_id[0];
		}
		return false;
	}

	protected function get_wp_post_id() {
		if ( isset( $this->wp_post_id ) ) {
			return $this->wp_post_id;
		}

		$video_id = SBY_Parse::get_video_id( $this->youtube_api_data );

		global $wpdb;
		$results = $wpdb->get_results( $wpdb->prepare( "SELECT post_id, meta_key FROM $wpdb->postmeta WHERE meta_value = %s AND meta_key = %s", $video_id, 'sby_video_id' ), ARRAY_A );

		if ( isset( $results[0] ) ) {
			$this->wp_post_id = $results[0]['post_id'];

			return $results[0]['post_id'];
		} else {
			return false;
		}
	}

	protected function get_post_content() {
		return '['.SBY_SLUG.'-single]';
	}
}